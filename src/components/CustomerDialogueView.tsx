import React, { useState, useEffect } from 'react';
import { Mic, MicOff, MessageSquare, Bot, User, Sparkles, Play, Square, Volume2, FileText, Wrench, CircleCheck as CheckCircle2, CircleAlert as AlertCircle, Send, RefreshCw, Clock, DollarSign, Tag, Circle as HelpCircle, CirclePlus as PlusCircle, ArrowRight } from 'lucide-react';
import { DialogueMessage, AudioRecordingScenario, RepairTicket } from '../types';

interface CustomerDialogueViewProps {
  onAddTicket?: (ticket: Omit<RepairTicket, 'id' | 'createdAt'>) => void;
}

const PRESET_SCENARIOS: AudioRecordingScenario[] = [
  {
    id: 'scen-1',
    title: 'Аудио-приемка: iPhone 15 Pro — падение на асфальт',
    clientName: 'Алексей Воронов',
    device: 'Apple iPhone 15 Pro (256GB, Natural Titanium)',
    audioDuration: '01:42',
    transcript: [
      {
        id: '1',
        sender: 'customer',
        senderName: 'Заказчик (Алексей)',
        text: 'Здравствуйте! Я только что уронил свой iPhone 15 Pro на асфальт. Стекло в паутине, экран не светится, хотя виброотклик от кнопок есть. Сколько будет стоить ремонт и сколько по времени?',
        timestamp: '11:14:02',
        sentiment: 'stressed',
        isAudioTranscript: true
      },
      {
        id: '2',
        sender: 'receptionist',
        senderName: 'Инженер-приемщик (Педант СЦ)',
        text: 'Добрый день, Алексей! Не переживайте, раз есть виброотклик — материнская плата и процессор живы. Поврежден OLED-модуль. Сейчас я включу ИИ-диагностику и проверю остаток оригинальных дисплеев на складе.',
        timestamp: '11:14:18',
        sentiment: 'neutral',
        isAudioTranscript: true
      },
      {
        id: '3',
        sender: 'ai_consultant',
        senderName: 'ИИ-Консультант (Gemini 2.5 Flash)',
        text: 'ДИАГНОСТИЧЕСКАЯ ПОДСКАЗКА: Высокая вероятность (98%) повреждения OLED-матрицы. В наличии на складе 3 шт. SKU: APL-IP15P-OLED-ORG. Рекомендуемая цена: 18 500 ₽ (запчасть + работа). Время по регламенту: 45 минут. Обязательно предложить клиенту влагозащитную проклейку BP-15.',
        timestamp: '11:14:20',
        sentiment: 'neutral'
      },
      {
        id: '4',
        sender: 'customer',
        senderName: 'Заказчик (Алексей)',
        text: 'Отлично, 45 минут меня устраивает! Главное, чтобы сохранились данные и работал Face ID.',
        timestamp: '11:14:35',
        sentiment: 'happy',
        isAudioTranscript: true
      }
    ],
    aiSummary: {
      problem: 'Разбита OLED-матрица и защитное стекло iPhone 15 Pro. Системная плата реагирует на кнопки.',
      urgentFlags: ['Проверить Face ID проектор после удара', 'Восстановить влагозащитный контур BP-15P'],
      recommendedParts: [
        'Дисплейный модуль OLED Original iPhone 15 Pro (SKU: APL-IP15P-OLED-ORG)',
        'Влагозащитная проклейка BP-15P Original (SKU: APL-IP15P-SEAL-BP)'
      ],
      estimatedPrice: 18500,
      timeMinutes: 45,
      pedantSlaNote: 'Регламент «Педант-Контроль»: перед выдачей обязательна калибровка TrueTone и тест влагозащиты 15 кПа.'
    }
  },
  {
    id: 'scen-2',
    title: 'Аудио-приемка: MacBook Air M3 — залили кофе, не заряжается',
    clientName: 'Мария Соболева',
    device: 'Apple MacBook Air M3 13" (16/512GB)',
    audioDuration: '02:15',
    transcript: [
      {
        id: '101',
        sender: 'customer',
        senderName: 'Заказчик (Мария)',
        text: 'Здравствуйте! Срочно нужна помощь, вчера вечером пролила сладкий кофе на клавиатуру MacBook Air M3. Утром попыталась включить — ноль реакции, индикатор MagSafe не горит.',
        timestamp: '14:20:10',
        sentiment: 'urgent',
        isAudioTranscript: true
      },
      {
        id: '102',
        sender: 'receptionist',
        senderName: 'Инженер-приемщик (Педант СЦ)',
        text: 'Мария, главное не подключайте зарядное устройство! Сладкий кофе вызывает электрохимическую коррозию на шине питания USB-PD. Нужна ультразвуковая чистка платы и диагностика контроллера.',
        timestamp: '14:20:30',
        sentiment: 'neutral',
        isAudioTranscript: true
      },
      {
        id: '103',
        sender: 'ai_consultant',
        senderName: 'ИИ-Консультант (Gemini 2.5 Flash)',
        text: 'ИНЖЕНЕРНОЕ РЕШЕНИЕ: Вероятно короткое замыкание по линии VDD_MAIN или выход из строя контроллера питания CD3217B12. Рекомендация: 1) Срочная разборка и УЗ-отмывка платы, 2) Прозвонка линии Type-C / CD3217. В наличии контроллеры CD3217B12 (SKU: IC-CD3217B12-PD). Ориентировочная стоимость: 14 000 ₽.',
        timestamp: '14:20:32',
        sentiment: 'urgent'
      }
    ],
    aiSummary: {
      problem: 'Залитие MacBook Air M3 сладким кофе. Повреждение контроллера питания USB-PD CD3217 и окисление платы.',
      urgentFlags: ['КРИТИЧНО: Запрет попыток включения', 'Срочная отмывка платы в УЗ-ванной'],
      recommendedParts: [
        'Контроллер питания USB-PD CD3217B12 (SKU: IC-CD3217B12-PD)',
        'Термопаста Arctic MX-6 и расходники для УЗ-чистки'
      ],
      estimatedPrice: 14000,
      timeMinutes: 120,
      pedantSlaNote: 'Регламент «Педант-Контроль»: обязательный тест 10 пунктов после чистки, проверка всех клавиш клавиатуры и тачпада.'
    }
  },
  {
    id: 'scen-3',
    title: 'Аудио-приемка: Samsung S24 Ultra — сильный нагрев и разряд АКБ',
    clientName: 'Игорь Дмитриев',
    device: 'Samsung Galaxy S24 Ultra (512GB)',
    audioDuration: '01:10',
    transcript: [
      {
        id: '201',
        sender: 'customer',
        senderName: 'Заказчик (Игорь)',
        text: 'Добрый день. У меня Samsung S24 Ultra стал разряжаться за полдня и горячий в районе камеры при беспроводной зарядке.',
        timestamp: '16:05:00',
        sentiment: 'neutral',
        isAudioTranscript: true
      },
      {
        id: '202',
        sender: 'ai_consultant',
        senderName: 'ИИ-Консультант (Gemini 2.5 Flash)',
        text: 'ДИАГНОСТИКА: Износ Li-Ion аккумулятора или межвитковое замыкание катушки NFC/Qi. В наличии оригинальная АКБ Samsung EB-BS928ABY (14 шт). Цена: 5 400 ₽. Время ремонта: 40 мин.',
        timestamp: '16:05:15',
        sentiment: 'neutral'
      }
    ],
    aiSummary: {
      problem: 'Износ аккумулятора Samsung Galaxy S24 Ultra или повреждение беспроводной катушки зарядки.',
      urgentFlags: ['Проверить нагрев катушки Qi тепловизором'],
      recommendedParts: [
        'Аккумулятор Original Samsung Galaxy S24 Ultra (SKU: SAM-S24U-BAT-ORG)',
        'Комплект заднего клеящего скотча S24U'
      ],
      estimatedPrice: 5400,
      timeMinutes: 40,
      pedantSlaNote: 'Регламент «Педант-Контроль»: проверка герметичности крышки после сборки и 3 цикла быстрого заряда.'
    }
  }
];

export const CustomerDialogueView: React.FC<CustomerDialogueViewProps> = ({ onAddTicket }) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(PRESET_SCENARIOS[0].id);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [customCustomerText, setCustomCustomerText] = useState<string>('');
  const [customAiQuestion, setCustomAiQuestion] = useState<string>('');
  
  const currentScenario = PRESET_SCENARIOS.find(s => s.id === selectedScenarioId) || PRESET_SCENARIOS[0];
  const [messages, setMessages] = useState<DialogueMessage[]>(currentScenario.transcript);
  const [showSummaryModal, setShowSummaryModal] = useState<boolean>(false);
  const [ticketCreated, setTicketCreated] = useState<boolean>(false);

  // Switch scenario
  const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    const scen = PRESET_SCENARIOS.find(s => s.id === id);
    if (scen) {
      setMessages(scen.transcript);
      setTicketCreated(false);
    }
  };

  // Timer for recording simulation
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingSeconds(1);
    // Add system notification message
    const notification: DialogueMessage = {
      id: 'sys-' + Date.now(),
      sender: 'system',
      senderName: 'AI SOFT PEDANT — Аудио-приемка',
      text: 'Включена запись разговора. Идёт потоковое распознавание речи (Speech-to-Text) и ИИ-анализ симптомов...',
      timestamp: new Date().toLocaleTimeString('ru-RU')
    };
    setMessages(prev => [...prev, notification]);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      const completionMsg: DialogueMessage = {
        id: 'sys-end-' + Date.now(),
        sender: 'ai_consultant',
        senderName: 'ИИ-Консультант (Gemini 2.5 Flash)',
        text: `Анализ аудио-приемки завершен! Распознано: устройство «${currentScenario.device}», клиент «${currentScenario.clientName}». Сформировано заключение для приемщика и подобран комплект запчастей.`,
        timestamp: new Date().toLocaleTimeString('ru-RU'),
        sentiment: 'happy'
      };
      setMessages(prev => [...prev, completionMsg]);
      setShowSummaryModal(true);
    }, 1200);
  };

  const handleSendCustomerMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCustomerText.trim()) return;

    const newMsg: DialogueMessage = {
      id: 'cust-' + Date.now(),
      sender: 'customer',
      senderName: 'Заказчик',
      text: customCustomerText.trim(),
      timestamp: new Date().toLocaleTimeString('ru-RU'),
      sentiment: 'stressed'
    };

    // AI consultant automated response
    const aiResponse: DialogueMessage = {
      id: 'ai-' + (Date.now() + 1),
      sender: 'ai_consultant',
      senderName: 'ИИ-Консультант (Gemini 2.5 Flash)',
      text: `АНАЛИЗ ЗАПРОСА ЗАКАЗЧИКА: Принято описание симптома. Рекомендуется провести экспресс-диагностику в присутствии клиента. Ориентировочное время: 3-5 минут. Запчасти проверены по складу СЦ "Педант".`,
      timestamp: new Date().toLocaleTimeString('ru-RU'),
      sentiment: 'neutral'
    };

    setMessages(prev => [...prev, newMsg, aiResponse]);
    setCustomCustomerText('');
  };

  const handleSendAiQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAiQuestion.trim()) return;

    const queryMsg: DialogueMessage = {
      id: 'rec-' + Date.now(),
      sender: 'receptionist',
      senderName: 'Инженер / Приемщик',
      text: `[Вопрос к ИИ-консультанту]: ${customAiQuestion.trim()}`,
      timestamp: new Date().toLocaleTimeString('ru-RU')
    };

    let replyText = 'СХЕМОТЕХНИКА И РЕГЛАМЕНТ ПЕДАНТА: По данному запросу рекомендуется проверить напряжение на основных шинах (PP_VDD_MAIN / PP_1V8_S2), осмотреть разъем на предмет окислов и обязательно выполнить 10 проверочных пунктов чек-листа перед выдачей.';
    if (customAiQuestion.toLowerCase().includes('цена') || customAiQuestion.toLowerCase().includes('стоим')) {
      replyText = `РАСЧЕТ ЦЕНЫ: Средняя стоимость ремонта данной модели в сети "Педант" составляет ${currentScenario.aiSummary.estimatedPrice} ₽ с учетом оригинальных запчастей и гарантии.`;
    } else if (customAiQuestion.toLowerCase().includes('время') || customAiQuestion.toLowerCase().includes('срок')) {
      replyText = `РЕГЛАМЕНТНОЕ ВРЕМЯ: Стандартное время выполнения ремонта — ${currentScenario.aiSummary.timeMinutes} минут. Гарантируется соблюдение SLA.`;
    }

    const aiReplyMsg: DialogueMessage = {
      id: 'ai-reply-' + (Date.now() + 1),
      sender: 'ai_consultant',
      senderName: 'ИИ-Консультант (Gemini 2.5 Flash)',
      text: replyText,
      timestamp: new Date().toLocaleTimeString('ru-RU'),
      sentiment: 'neutral'
    };

    setMessages(prev => [...prev, queryMsg, aiReplyMsg]);
    setCustomAiQuestion('');
  };

  const handleCreateTicketFromDialogue = () => {
    if (onAddTicket) {
      onAddTicket({
        ticketNumber: 'PED-' + Math.floor(4100 + Math.random() * 900),
        clientName: currentScenario.clientName,
        device: currentScenario.device,
        symptom: currentScenario.aiSummary.problem,
        status: 'new',
        technician: 'Мастер-Педант 1 кат. (ИИ Диагностика)',
        estimatedCost: currentScenario.aiSummary.estimatedPrice,
        pedantScore: undefined
      });
    }
    setTicketCreated(true);
    setShowSummaryModal(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Крупный заголовок и панель управления записью */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200 flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                <span>Аудио-Приемка СЦ «Педант»</span>
              </span>
              <span className="text-xs font-mono text-slate-500">Gemini 2.5 Flash Voice-to-Text</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Диалоговые окна Заказчика и ИИ-Консультанта
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Фиксация разговора заказчика с инженером, автоматическая ИИ-расшифровка поломки, калькуляция цены и подсказки мастера в реальном времени.
            </p>
          </div>

          {/* КНОПКА ЗАПИСАТЬ РАЗГОВОР (ПРИОРИТЕТНОЕ ТРЕБОВАНИЕ ПОЛЬЗОВАТЕЛЯ) */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {!isRecording ? (
              <button
                onClick={handleStartRecording}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-md shadow-rose-500/25 transition-all active:scale-95"
              >
                <Mic className="w-5 h-5 animate-bounce" />
                <span>Записать разговор</span>
              </button>
            ) : (
              <button
                onClick={handleStopRecording}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm border border-rose-500 shadow-md transition-all active:scale-95"
              >
                <Square className="w-5 h-5 text-rose-400 fill-rose-400" />
                <span>Остановить запись ({formatTime(recordingSeconds)})</span>
              </button>
            )}

            <button
              onClick={() => setShowSummaryModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm border border-indigo-200 transition-all"
            >
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Акт ИИ-Диагностики</span>
            </button>
          </div>
        </div>

        {/* Индикатор звуковой волны при записи */}
        {isRecording && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                {[...Array(12)].map((_, idx) => (
                  <div
                    key={idx}
                    className="w-1.5 bg-rose-500 rounded-full animate-pulse"
                    style={{
                      height: `${12 + ((idx * 7) % 18)}px`,
                      animationDelay: `${idx * 100}ms`
                    }}
                  ></div>
                ))}
              </div>
              <div className="text-xs font-semibold text-rose-900">
                Идёт запись разговора: <span className="font-mono">{currentScenario.clientName} ({currentScenario.device})</span> — Gemini Speech-to-Text распознаёт симптомы...
              </div>
            </div>
            <button
              onClick={handleStopRecording}
              className="text-xs font-bold text-rose-700 hover:underline"
            >
              Завершить приемку
            </button>
          </div>
        )}

        {/* Выбор готового сценария разговора */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Сценарии аудиоприемки:</span>
          {PRESET_SCENARIOS.map(scen => (
            <button
              key={scen.id}
              onClick={() => handleSelectScenario(scen.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedScenarioId === scen.id
                  ? 'bg-slate-900 text-white shadow-sm font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {scen.title.replace('Аудио-приемка: ', '')}
            </button>
          ))}
        </div>
      </div>

      {/* ДВА ДИАЛОГОВЫХ ОКНА: ЗАКАЗЧИК / ПРИЕМКА И ИИ-КОНСУЛЬТАНТ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ======================= ЛЕВОЕ ОКНО: ДИАЛОГОВОЕ ОКНО ЗАКАЗЧИКА ======================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[560px]">
          {/* Шапка окна Заказчика */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/80 rounded-t-xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <span>Диалоговое окно Заказчика (Клиент / Приемка)</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-blue-100 text-blue-700 font-semibold">
                    Входной поток
                  </span>
                </h2>
                <p className="text-xs text-slate-500 font-mono">
                  {currentScenario.clientName} • {currentScenario.device}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-1 text-xs font-mono text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{currentScenario.audioDuration}</span>
            </div>
          </div>

          {/* Список сообщений заказчика и приемщика */}
          <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/40">
            {messages
              .filter(m => m.sender === 'customer' || m.sender === 'receptionist' || m.sender === 'system')
              .map(msg => {
                const isCustomer = msg.sender === 'customer';
                const isSystem = msg.sender === 'system';

                if (isSystem) {
                  return (
                    <div key={msg.id} className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-center text-xs text-amber-800 font-medium">
                      {msg.text}
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'}`}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-bold text-slate-700">
                        {msg.senderName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {msg.timestamp}
                      </span>
                      {msg.sentiment === 'stressed' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700">
                          Срочно / Стресс
                        </span>
                      )}
                      {msg.sentiment === 'urgent' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-700">
                          Внимание
                        </span>
                      )}
                    </div>
                    <div
                      className={`max-w-[88%] p-3.5 rounded-xl text-xs sm:text-sm shadow-sm ${
                        isCustomer
                          ? 'bg-white border border-slate-200 text-slate-900 rounded-tl-none'
                          : 'bg-blue-600 text-white rounded-tr-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Форма ввода сообщения от лица заказчика */}
          <form onSubmit={handleSendCustomerMessage} className="p-3 border-t border-slate-200 bg-white rounded-b-xl">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={customCustomerText}
                onChange={(e) => setCustomCustomerText(e.target.value)}
                placeholder="Ввести реплику Заказчика (симптомы, вопрос по цене)..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center space-x-1.5 transition-all"
              >
                <span>Отправить</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        {/* ======================= ПРАВОЕ ОКНО: ДИАЛОГОВОЕ ОКНО ИИ-КОНСУЛЬТАНТА ======================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[560px]">
          {/* Шапка окна ИИ-Консультанта */}
          <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-t-xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold shadow-md">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center space-x-2">
                  <span>Диалоговое окно ИИ-Консультанта (Gemini AI)</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                    Эксперт Педант
                  </span>
                </h2>
                <p className="text-xs text-slate-300">
                  Анализ аудиоприемки в реальном времени • Подбор SKU и SLA
                </p>
              </div>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-400/20 text-emerald-300">
              ● Онлайн
            </span>
          </div>

          {/* Список сообщений ИИ-консультанта */}
          <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/40">
            {messages
              .filter(m => m.sender === 'ai_consultant')
              .map(msg => (
                <div key={msg.id} className="flex flex-col items-start">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-bold text-indigo-700 flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{msg.senderName}</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {msg.timestamp}
                    </span>
                  </div>
                  <div className="max-w-[95%] p-3.5 rounded-xl text-xs sm:text-sm bg-indigo-50/70 border border-indigo-200/80 text-slate-900 shadow-sm">
                    <div className="whitespace-pre-line leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

            {/* Блок быстрого акта ИИ-Диагностики внутри консультанта */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                  <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Рекомендованный комплект (Склад Педант):</span>
                </span>
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {currentScenario.aiSummary.estimatedPrice} ₽ / {currentScenario.aiSummary.timeMinutes} мин
                </span>
              </div>
              <ul className="space-y-1">
                {currentScenario.aiSummary.recommendedParts.map((part, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-mono">{part}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Форма вопроса ИИ-консультанту от инженера */}
          <form onSubmit={handleSendAiQuestion} className="p-3 border-t border-slate-200 bg-white rounded-b-xl">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={customAiQuestion}
                onChange={(e) => setCustomAiQuestion(e.target.value)}
                placeholder="Спросить ИИ-Консультанта (схемотехника, цена, остаток SKU)..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center space-x-1.5 transition-all"
              >
                <span>Спросить</span>
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Модальное окно: АКТ АУДИОПРИЕМКИ И СОЗДАНИЕ ТИКЕТА В CRM */}
      {showSummaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Акт ИИ-Диагностики (Аудио-Приемка СЦ «Педант»)
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {currentScenario.clientName} • {currentScenario.device}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSummaryModal(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 px-2 py-1 rounded"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Распознанная неисправность:
                </div>
                <div className="text-sm font-semibold text-slate-900">
                  {currentScenario.aiSummary.problem}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    Предварительная цена
                  </div>
                  <div className="text-xl font-black text-emerald-900 font-mono mt-1">
                    {currentScenario.aiSummary.estimatedPrice.toLocaleString('ru-RU')} ₽
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
                  <div className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                    Регламентное время
                  </div>
                  <div className="text-xl font-black text-blue-900 font-mono mt-1">
                    {currentScenario.aiSummary.timeMinutes} минут
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Подобранные оригинальные запчасти со склада:
                </div>
                <ul className="space-y-1.5">
                  {currentScenario.aiSummary.recommendedParts.map((part, i) => (
                    <li key={i} className="text-xs text-slate-800 bg-slate-100 px-3 py-2 rounded-lg font-mono flex items-center justify-between">
                      <span>{part}</span>
                      <span className="text-emerald-700 font-bold">В НАЛИЧИИ</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                <strong>Регламент «Педант-Контроль»:</strong> {currentScenario.aiSummary.pedantSlaNote}
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setShowSummaryModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Закрыть
              </button>
              {!ticketCreated ? (
                <button
                  onClick={handleCreateTicketFromDialogue}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center space-x-2 shadow-md shadow-indigo-500/25 transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Создать Заказ-Наряд в CRM Педант</span>
                </button>
              ) : (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Тикет создан в CRM!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
