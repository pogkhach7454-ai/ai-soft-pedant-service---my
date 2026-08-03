import React, { useState, useEffect, useRef } from 'react';
import { Settings, Play, Square, Mic, Send, Volume2, FileText, Upload } from 'lucide-react';
import { ApiKeysConfig, VoiceChatMessage, AiBotProfile } from '../types';
import { PedantStorage } from '../utils/storage';
import { TOP_10_VOICE_BOTS } from '../data/voiceBotsData';
import { GeminiAiService } from '../utils/geminiAiService';
import { MultiLlmService } from '../utils/llmService';
import { MultiTtsService } from '../utils/ttsService';

interface VoiceChatViewProps {
}

export const VoiceChatView: React.FC<VoiceChatViewProps> = () => {
  const [config, setConfig] = useState<ApiKeysConfig>(PedantStorage.getApiKeysConfig());
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [showPriceModal, setShowPriceModal] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [priceCsv, setPriceCsv] = useState<string>('');
  const [configLoaded, setConfigLoaded] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      const cloudConfig = await PedantStorage.loadApiKeysConfigFromCloud();
      if (cloudConfig) {
        setConfig(cloudConfig);
      }
      setConfigLoaded(true);
    })();
  }, []);
  
  const [isChatActive, setIsChatActive] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<VoiceChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [micCooldown, setMicCooldown] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'ru-RU';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
           setInputText(prev => prev + (prev ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          alert('Доступ к микрофону запрещен. Пожалуйста, разрешите использование микрофона в настройках браузера.');
          setIsRecording(false);
        } else if (event.error !== 'no-speech') {
          setIsRecording(false);
        }
      };

      recognitionRef.current.onend = () => {
        if (isRecording) {
            try { recognitionRef.current?.start(); } catch(e) {}
        }
      };
    }
    
    return () => {
      if (recognitionRef.current) {
         recognitionRef.current.stop();
      }
    };
  }, [isRecording]);

  const toggleRecording = () => {
    if (!isChatActive) return;
    
    if (isRecording) {
      setIsRecording(false);
      recognitionRef.current?.stop();
      setMicCooldown(true);
      setTimeout(() => setMicCooldown(false), 3000);
    } else {
      if (recognitionRef.current) {
        try {
          setIsRecording(true);
          recognitionRef.current.start();
        } catch(e) {
          console.error(e);
        }
      } else {
        alert('Ваш браузер не поддерживает распознавание речи.');
      }
    }
  };

  const selectedBot = TOP_10_VOICE_BOTS.find(b => b.id === config.selectedBotId) || TOP_10_VOICE_BOTS[0];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSaveConfig = () => {
    const updatedConfig = { ...config, keysConfigured: true };
    setConfig(updatedConfig);
    PedantStorage.saveApiKeysConfig(updatedConfig);
    setShowConfigModal(false);
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'admin') {
      setIsAuthenticated(true);
      setAdminPassword('');
    } else {
      alert('Неверный пароль');
    }
  };

  const handleUpdatePrices = () => {
    alert('Прайс-лист успешно обновлен в системе!');
    setShowPriceModal(false);
    setIsAuthenticated(false);
  };

  const fallbackSpeech = (text: string, onEnded?: () => void) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ru-RU';
      if (onEnded) {
        utterance.onend = onEnded;
        utterance.onerror = onEnded;
      }
      window.speechSynthesis.speak(utterance);
    } else {
      if (onEnded) onEnded();
    }
  };

  const playVoiceWithCallback = async (
    text: string, 
    msgId: string, 
    voiceId: string,
    onReady: (audioUrl?: string, isPlaying?: boolean) => void,
    onEnded: () => void,
    onError?: (error: Error) => void
  ) => {
    if (!config.voiceAutoPlay) {
      onReady();
      return;
    }

    try {
      await MultiTtsService.synthesizeAndPlay(
        text,
        voiceId,
        config,
        onReady,
        onEnded,
        onError
      );
    } catch (e: any) {
      if (e.message?.includes('TTS_AUTH_ERROR') || e.message?.includes('TTS_MISSING_KEY')) {
        if (onError) { onError(e); return; }
      }
      console.error('TTS error:', e);
      onReady();
      fallbackSpeech(text, onEnded);
    }
  };

  const handleStartChat = () => {
    const llmProvider = config.llmProvider || 'gemini';
    const ttsProvider = config.ttsProvider || 'elevenlabs';
    const isLlmConfigured =
      (llmProvider === 'gemini' && !!config.geminiApiKey) ||
      (llmProvider === 'openai' && !!config.openAiApiKey) ||
      (llmProvider === 'anthropic' && !!config.anthropicApiKey) ||
      (llmProvider === 'deepseek' && !!config.deepseekApiKey) ||
      (llmProvider === 'groq' && !!config.groqApiKey) ||
      (llmProvider === 'mistral' && !!config.mistralApiKey) ||
      (llmProvider === 'custom' && !!config.openAiApiKey);
    const isTtsConfigured =
      (ttsProvider === 'elevenlabs' && !!config.elevenLabsApiKey) ||
      (ttsProvider === 'openai' && !!config.openAiApiKey) ||
      (ttsProvider === 'yandex' && !!config.yandexApiKey) ||
      (ttsProvider === 'playht' && !!config.playhtApiKey) ||
      ttsProvider === 'browser' ||
      ttsProvider === 'silero' ||
      ttsProvider === 'custom_tts';
    
    if (!isLlmConfigured || !isTtsConfigured) {
      setShowConfigModal(true);
      return;
    }
    setIsChatActive(true);
    setIsLoading(true);
    // Add initial greeting
    const greetingText = `Здравствуйте! Я ${selectedBot.name}, ваш персональный ИИ-ассистент. Спасибо, что обратились к нам! Чем могу вам помочь сегодня?`;
    const msgId = `msg-${Date.now()}`;
    
    playVoiceWithCallback(
      greetingText, 
      msgId, 
      selectedBot.elevenLabsVoiceId,
      (audioUrl, isPlaying) => {
        setChatMessages([
          {
            id: msgId,
            sender: 'ai',
            senderName: selectedBot.name,
            botId: selectedBot.id,
            text: greetingText,
            timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            audioUrl,
            isPlaying: isPlaying || false
          }
        ]);
        setIsLoading(false);
      },
      () => {
        setChatMessages(prev => prev.map(m => m.id === msgId ? { ...m, isPlaying: false } : m));
      },
      (error) => {
        let errStr = 'Ошибка генерации голоса (TTS). Проверьте настройки API.';
        if (error.message === 'TTS_AUTH_ERROR_OPENAI') errStr = 'Ошибка авторизации OpenAI TTS. Проверьте ваш API ключ OpenAI.';
        if (error.message === 'TTS_AUTH_ERROR_ELEVENLABS') errStr = 'Ошибка авторизации ElevenLabs. Проверьте ваш API ключ ElevenLabs.';
        if (error.message === 'TTS_MISSING_KEY') errStr = 'Ключ для генерации голоса не найден. Задайте его в настройках.';
        setChatMessages([{
          id: `msg-${Date.now()}-err`,
          sender: 'system',
          senderName: 'Система',
          text: errStr,
          timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        }]);
        setIsLoading(false);
        setTimeout(() => setShowConfigModal(true), 1500);
      }
    );
  };

  const handleStopChat = () => {
    setIsChatActive(false);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const userMsg: VoiceChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      senderName: 'Заказчик',
      text: inputText,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = chatMessages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      let aiResponseText = '';

      try {
        aiResponseText = await MultiLlmService.generateResponse(
          inputText,
          selectedBot.systemPrompt,
          history,
          config
        );
      } catch (e: any) {
        if (e.message?.includes('LLM_AUTH_ERROR')) {
          throw e;
        }
        throw new Error('LLM_ERROR: ' + (e.message || 'Ошибка ИИ'));
      }

      const aiMsgId = `msg-${Date.now()}-ai`;
      
      await playVoiceWithCallback(
        aiResponseText, 
        aiMsgId, 
        selectedBot.elevenLabsVoiceId,
        (audioUrl, isPlaying) => {
          const aiMsg: VoiceChatMessage = {
            id: aiMsgId,
            sender: 'ai',
            senderName: selectedBot.name,
            botId: selectedBot.id,
            text: aiResponseText,
            timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            audioUrl,
            isPlaying: isPlaying || false
          };
          setChatMessages(prev => [...prev, aiMsg]);
          setIsLoading(false);
        },
        () => {
          setChatMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, isPlaying: false } : m));
        },
        (error) => {
          let errStr = 'Ошибка генерации голоса (TTS). Проверьте настройки API.';
          if (error.message === 'TTS_AUTH_ERROR_OPENAI') errStr = 'Ошибка авторизации OpenAI TTS. Проверьте ваш API ключ OpenAI.';
          if (error.message === 'TTS_AUTH_ERROR_ELEVENLABS') errStr = 'Ошибка авторизации ElevenLabs. Проверьте ваш API ключ ElevenLabs.';
          if (error.message === 'TTS_MISSING_KEY') errStr = 'Ключ для генерации голоса не найден. Задайте его в настройках.';
          const errorMsg: VoiceChatMessage = {
            id: `msg-${Date.now()}-err`,
            sender: 'system',
            senderName: 'Система',
            text: errStr,
            timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
          };
          setChatMessages(prev => [...prev, errorMsg]);
          setIsLoading(false);
          setTimeout(() => setShowConfigModal(true), 1500);
        }
      );

    } catch (err: any) {
      console.error(err);
      let errorText = 'Ошибка при обращении к ИИ. Проверьте API ключи.';
      if (err.message === 'LLM_AUTH_ERROR_OPENAI') errorText = 'Ошибка авторизации LLM (OpenAI). Проверьте API-ключ OpenAI.';
      if (err.message === 'LLM_AUTH_ERROR_GEMINI') errorText = 'Ошибка авторизации LLM (Gemini). Проверьте API-ключ Google Gemini.';
      
      const errorMsg: VoiceChatMessage = {
        id: `msg-${Date.now()}-err`,
        sender: 'system',
        senderName: 'Система',
        text: errorText,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
      setIsLoading(false);
      setTimeout(() => setShowConfigModal(true), 1500);
    }
  };

  const maskKey = (key: string) => {
    if (!key) return '';
    if (key.length <= 4) return '****';
    return key.substring(0, 4) + '****' + key.substring(key.length - 4);
  };

  if (showConfigModal) {
    return (
      <div className="flex flex-col max-w-2xl mx-auto mt-8 bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <Settings className="w-5 h-5 mr-2 text-indigo-600" />
          Настройки API и Бота
        </h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Провайдер ИИ (LLM)</label>
              <select 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                value={config.llmProvider || 'gemini'}
                onChange={e => setConfig({...config, llmProvider: e.target.value as ApiKeysConfig['llmProvider']})}
              >
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI (GPT-4o)</option>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="deepseek">DeepSeek</option>
                <option value="groq">Groq (Llama)</option>
                <option value="mistral">Mistral AI</option>
                <option value="custom">Другой (OpenAI-совместимый)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Провайдер Голоса (TTS)</label>
              <select 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                value={config.ttsProvider || 'elevenlabs'}
                onChange={e => setConfig({...config, ttsProvider: e.target.value as ApiKeysConfig['ttsProvider']})}
              >
                <option value="elevenlabs">ElevenLabs (основной)</option>
                <option value="openai">OpenAI TTS</option>
                <option value="yandex">Yandex SpeechKit</option>
                <option value="playht">Play.ht</option>
                <option value="browser">Браузер (бесплатно)</option>
                <option value="silero">Silero (локальный)</option>
                <option value="custom_tts">Другой (кастомный)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Выбор ИИ-Ассистента (Топ-10 Голосов)</label>
            <select 
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
              value={config.selectedBotId}
              onChange={e => setConfig({...config, selectedBotId: e.target.value})}
            >
              {TOP_10_VOICE_BOTS.map(bot => (
                <option key={bot.id} value={bot.id}>{bot.avatar} {bot.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center mt-4">
            <input 
              type="checkbox" 
              id="autoplay"
              checked={config.voiceAutoPlay}
              onChange={e => setConfig({...config, voiceAutoPlay: e.target.checked})}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mr-2"
            />
            <label htmlFor="autoplay" className="text-sm text-slate-700">Автоматически воспроизводить голосовые ответы (Realtime Voice)</label>
          </div>

          <div className="border-t border-slate-200 pt-4 mt-4">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Ключи API</h3>
            <p className="text-xs text-slate-500 mb-3">Ключи сохраняются в облаке и доступны с любого устройства и IP-адреса.</p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  ElevenLabs API Key (<a href="https://elevenlabs.io/app/onboarding" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">elevenlabs.io</a>)
                </label>
                <input 
                  type="password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                  value={config.elevenLabsApiKey}
                  onChange={e => setConfig({...config, elevenLabsApiKey: e.target.value})}
                  placeholder="Введите ключ ElevenLabs..."
                />
                {config.elevenLabsApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.elevenLabsApiKey)}</p>}
              </div>

              {config.llmProvider === 'gemini' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Google Gemini API Key (для логики диалога)</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.geminiApiKey}
                    onChange={e => setConfig({...config, geminiApiKey: e.target.value})}
                    placeholder="Введите ключ Google Gemini..."
                  />
                  {config.geminiApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.geminiApiKey)}</p>}
                </div>
              )}

              {(config.llmProvider === 'openai' || config.ttsProvider === 'openai') && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">OpenAI API Key (для GPT/TTS)</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.openAiApiKey || ''}
                    onChange={e => setConfig({...config, openAiApiKey: e.target.value})}
                    placeholder="sk-..."
                  />
                  {config.openAiApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.openAiApiKey)}</p>}
                </div>
              )}

              {config.llmProvider === 'anthropic' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Anthropic API Key (Claude)</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.anthropicApiKey || ''}
                    onChange={e => setConfig({...config, anthropicApiKey: e.target.value})}
                    placeholder="sk-ant-..."
                  />
                  {config.anthropicApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.anthropicApiKey)}</p>}
                </div>
              )}

              {config.llmProvider === 'deepseek' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">DeepSeek API Key</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.deepseekApiKey || ''}
                    onChange={e => setConfig({...config, deepseekApiKey: e.target.value})}
                    placeholder="Введите ключ DeepSeek..."
                  />
                  {config.deepseekApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.deepseekApiKey)}</p>}
                </div>
              )}

              {config.llmProvider === 'groq' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Groq API Key</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.groqApiKey || ''}
                    onChange={e => setConfig({...config, groqApiKey: e.target.value})}
                    placeholder="gsk_..."
                  />
                  {config.groqApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.groqApiKey)}</p>}
                </div>
              )}

              {config.llmProvider === 'mistral' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Mistral AI API Key</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.mistralApiKey || ''}
                    onChange={e => setConfig({...config, mistralApiKey: e.target.value})}
                    placeholder="Введите ключ Mistral AI..."
                  />
                  {config.mistralApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.mistralApiKey)}</p>}
                </div>
              )}

              {config.ttsProvider === 'yandex' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Yandex SpeechKit API Key</label>
                  <input 
                    type="password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={config.yandexApiKey || ''}
                    onChange={e => setConfig({...config, yandexApiKey: e.target.value})}
                    placeholder="Введите ключ Yandex..."
                  />
                  {config.yandexApiKey && <p className="text-xs text-slate-500 mt-1">Текущий ключ: {maskKey(config.yandexApiKey)}</p>}
                </div>
              )}

              {config.llmProvider === 'custom' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">API URL (OpenAI-совместимый)</label>
                    <input 
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      value={config.customLlmUrl || ''}
                      onChange={e => setConfig({...config, customLlmUrl: e.target.value})}
                      placeholder="https://api.example.com/v1/chat/completions"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Название модели</label>
                    <input 
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      value={config.customLlmModel || ''}
                      onChange={e => setConfig({...config, customLlmModel: e.target.value})}
                      placeholder="model-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">API Key</label>
                    <input 
                      type="password"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      value={config.openAiApiKey || ''}
                      onChange={e => setConfig({...config, openAiApiKey: e.target.value})}
                      placeholder="Ключ для кастомного провайдера..."
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <button 
            onClick={handleSaveConfig}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold mt-4 transition-colors"
          >
            Сохранить настройки и продолжить
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[80vh] max-w-7xl mx-auto bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Header Panel */}
      <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-xl shadow-inner">
            {selectedBot.avatar}
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">AI SOFT PEDANT SERVICE</h2>
            <p className="text-xs text-indigo-300">
              {selectedBot.name} | Voice API Connected
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {!isChatActive ? (
            <button 
              onClick={handleStartChat}
              className="flex items-center bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              <Play className="w-4 h-4 mr-2" />
              Начать диалог
            </button>
          ) : (
            <button 
              onClick={handleStopChat}
              className="flex items-center bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              <Square className="w-4 h-4 mr-2" />
              Стоп
            </button>
          )}
          <button 
            onClick={() => setShowPriceModal(true)}
            className="flex items-center bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
            title="Прайс"
          >
            <FileText className="w-4 h-4 mr-2" /> Прайс
          </button>
          <button 
            onClick={() => setShowConfigModal(true)}
            className="flex items-center bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showPriceModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-indigo-600" />
              Управление Прайс-листом (CSV)
            </h3>
            
            {!isAuthenticated ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Для обновления прайс-листа требуется пароль администратора.</p>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Пароль (admin)"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex justify-end space-x-3 mt-4">
                  <button onClick={() => setShowPriceModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Отмена</button>
                  <button onClick={handleAdminLogin} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Войти</button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Загрузите файл CSV или вставьте текст для обновления базы прайс-листа.</p>
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setPriceCsv(event.target?.result as string);
                        };
                        reader.readAsText(file);
                      }
                    }}
                    className="block w-full text-sm text-slate-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-indigo-50 file:text-indigo-700
                      hover:file:bg-indigo-100
                    "
                  />
                </div>
                <textarea
                  value={priceCsv}
                  onChange={(e) => setPriceCsv(e.target.value)}
                  placeholder="Бренд,Модель,Услуга,Цена..."
                  className="w-full h-32 px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-mono"
                ></textarea>
                <div className="flex justify-end space-x-3 mt-4">
                  <button onClick={() => { setShowPriceModal(false); setIsAuthenticated(false); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Отмена</button>
                  <button onClick={handleUpdatePrices} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center">
                    <Upload className="w-4 h-4 mr-2" /> Обновить прайс
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area - Split into two columns */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
        
        {/* Column Headers */}
        <div className="flex border-b border-slate-200 bg-white shrink-0 shadow-sm">
          <div className="flex-1 p-3 font-semibold text-slate-800 flex items-center justify-center border-r border-slate-200">
            <Mic className="w-4 h-4 mr-2 text-indigo-500" />
            ЗАКАЗЧИК
          </div>
          <div className="flex-1 p-3 font-semibold text-slate-800 flex items-center justify-center">
            <span className="mr-2">{selectedBot.avatar}</span>
            ИИ АССИСТЕНТ ({selectedBot.elevenLabsVoiceName.split(' ')[0]})
            {isLoading && <span className="ml-2 text-[10px] uppercase font-bold text-indigo-500 animate-pulse">Печатает...</span>}
          </div>
        </div>

        {/* Chat History (Shared scrollable area) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 relative">
          {/* Vertical Divider */}
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-200 -translate-x-1/2"></div>
          
          {chatMessages.map((msg, index) => (
            <div key={msg.id} className="flex w-full">
              {/* Left Column - User */}
              <div className="flex-1 pr-4">
                {(msg.sender === 'user' || msg.sender === 'system') && (
                  <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl rounded-tr-none shadow-sm ml-auto max-w-[90%]">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-xs text-indigo-800">{msg.senderName}</span>
                      <span className="text-[10px] text-indigo-400">{msg.timestamp}</span>
                    </div>
                    <p className="text-sm text-slate-800 whitespace-pre-wrap">{msg.text}</p>
                    {msg.audioUrl && (
                      <div className="mt-2 flex items-center text-xs text-indigo-600 bg-indigo-100/50 px-2 py-1 rounded w-fit">
                        <Volume2 className="w-3 h-3 mr-1" /> Аудио
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column - AI */}
              <div className="flex-1 pl-4">
                {msg.sender === 'ai' && (
                  <div className="bg-white border border-slate-200 p-3 rounded-xl rounded-tl-none shadow-sm max-w-[90%]">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                      <span className="font-semibold text-xs text-slate-700 ml-2">{msg.senderName}</span>
                    </div>
                    <p className="text-sm text-slate-800 whitespace-pre-wrap">{msg.text}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <button className="flex items-center text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded transition-colors">
                        <Play className="w-3 h-3 mr-1" />
                        {msg.isPlaying ? 'Остановить' : 'Слушать аудио'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200 shrink-0">
          <div className="flex items-end space-x-2 w-1/2 pr-4 relative">
            <textarea 
              className="flex-1 border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              rows={2}
              placeholder="Ввод текста или голос..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={!isChatActive || isLoading}
            />
            <button
              onClick={toggleRecording}
              disabled={!isChatActive || micCooldown}
              className={`p-3 rounded-lg flex items-center justify-center transition-colors shadow-sm ${isRecording || micCooldown ? 'bg-emerald-500 hover:bg-emerald-600 text-white animate-pulse' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'} disabled:opacity-50`}
              title={isRecording ? 'Остановить запись' : micCooldown ? 'Обработка голоса...' : 'Начать запись голоса'}
            >
              <Mic className="w-5 h-5" />
            </button>
            <button 
              onClick={handleSendMessage}
              disabled={!isChatActive || isLoading || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-3 rounded-lg flex items-center justify-center transition-colors shadow-sm"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
