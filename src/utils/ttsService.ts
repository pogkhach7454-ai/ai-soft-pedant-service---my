import { ApiKeysConfig } from '../types';

export class MultiTtsService {
  static fallbackBrowserSpeech(
    text: string,
    speechRate: number = 1.0,
    onEnded?: () => void
  ) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ru-RU';
      utterance.rate = speechRate;
      if (onEnded) {
        utterance.onend = () => onEnded();
        utterance.onerror = () => onEnded();
      }
      window.speechSynthesis.speak(utterance);
    } else {
      if (onEnded) onEnded();
    }
  }

  static async synthesizeAndPlay(
    text: string,
    botDefaultVoiceId: string,
    config: ApiKeysConfig,
    onReady: (audioUrl?: string, isPlaying?: boolean) => void,
    onEnded: () => void,
    onError?: (error: Error) => void
  ) {
    if (!config.voiceAutoPlay) {
      onReady();
      return;
    }

    const startAudio = (audio: HTMLAudioElement, url: string) => {
      audio.playbackRate = config.speechRate || 1.0;
      onReady(url, true);
      audio.play().catch((err) => {
        console.warn('Playback error:', err);
        onEnded();
      });
      audio.onended = onEnded;
      audio.onerror = () => {
        onEnded();
      };
    };

    const provider = config.ttsProvider || 'elevenlabs';
    const effectiveVoiceId =
      config.useCustomVoiceId && config.customVoiceId?.trim()
        ? config.customVoiceId.trim()
        : botDefaultVoiceId;

    try {
      // 1. Browser Web Speech API (free built-in)
      if (provider === 'browser') {
        onReady(undefined, true);
        this.fallbackBrowserSpeech(text, config.speechRate || 1.0, onEnded);
        return;
      }

      // 2. OpenAI TTS
      if (provider === 'openai') {
        const key = config.openAiApiKey;
        if (!key) {
          throw new Error('TTS_MISSING_KEY_OPENAI');
        }
        const response = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'tts-1',
            input: text,
            voice: 'alloy',
            speed: config.speechRate || 1.0
          })
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error('TTS_AUTH_ERROR_OPENAI');
        }
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`OpenAI TTS Error (${response.status}): ${errText}`);
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        startAudio(audio, audioUrl);
        return;
      }

      // 3. ElevenLabs TTS
      if (provider === 'elevenlabs') {
        const key = config.elevenLabsApiKey;
        if (!key) {
          throw new Error('TTS_MISSING_KEY_ELEVENLABS');
        }
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${effectiveVoiceId}`, {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': key,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            text: text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75
            }
          })
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error('TTS_AUTH_ERROR_ELEVENLABS');
        }
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`ElevenLabs Error (${response.status}): ${errText}`);
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        startAudio(audio, audioUrl);
        return;
      }

      // 4. Yandex SpeechKit
      if (provider === 'yandex') {
        const key = config.yandexApiKey;
        if (!key) {
          throw new Error('TTS_MISSING_KEY_YANDEX');
        }
        // If API calls fail or need IAM token, fallback gracefully
        const response = await fetch('https://tts.api.cloud.yandex.net/speech/v1/tts:synthesize', {
          method: 'POST',
          headers: {
            'Authorization': `Api-Key ${key}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            text: text,
            lang: 'ru-RU',
            voice: 'alena',
            speed: String(config.speechRate || 1.0)
          })
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error('TTS_AUTH_ERROR_YANDEX');
        }
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Yandex TTS Error (${response.status}): ${errText}`);
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        startAudio(audio, audioUrl);
        return;
      }

      // 5. Play.ht
      if (provider === 'playht') {
        const key = config.playhtApiKey;
        if (!key) {
          throw new Error('TTS_MISSING_KEY_PLAYHT');
        }
        throw new Error('Play.ht: Требуется настройка User-ID в личном кабинете.');
      }

      // 6. Silero / Local TTS / Custom TTS
      if (provider === 'silero' || provider === 'custom_tts') {
        // Use Web Speech API as graceful fallback if local server is not running
        onReady(undefined, true);
        this.fallbackBrowserSpeech(text, config.speechRate || 1.0, onEnded);
        return;
      }

      // Fallback
      onReady(undefined, true);
      this.fallbackBrowserSpeech(text, config.speechRate || 1.0, onEnded);
    } catch (e: any) {
      if (
        e.message?.includes('TTS_AUTH_ERROR') ||
        e.message?.includes('TTS_MISSING_KEY')
      ) {
        if (onError) onError(e);
        return;
      }
      console.warn('TTS provider error, falling back to browser speech:', e);
      onReady(undefined, true);
      this.fallbackBrowserSpeech(text, config.speechRate || 1.0, onEnded);
    }
  }
}
