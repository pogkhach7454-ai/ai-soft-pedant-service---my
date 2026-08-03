import { ApiKeysConfig } from '../types';
import { GeminiAiService } from './geminiAiService';

export class MultiLlmService {
  static async generateResponse(
    userMessage: string,
    systemPrompt: string,
    history: { role: 'user' | 'model'; text: string }[],
    config: ApiKeysConfig
  ): Promise<string> {
    const provider = config.llmProvider || 'gemini';

    // 1. Google Gemini
    if (provider === 'gemini') {
      try {
        return await GeminiAiService.callGeminiChat(
          userMessage,
          systemPrompt,
          history,
          config.geminiApiKey
        );
      } catch (e: any) {
        if (e.message?.includes('API Key') || e.message?.includes('API key') || e.status === 401 || e.status === 403) {
          throw new Error('LLM_AUTH_ERROR_GEMINI');
        }
        throw new Error('LLM_ERROR_GEMINI: ' + (e.message || 'Ошибка подключения к Gemini'));
      }
    }

    // Prepare OpenAI compatible messages array
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.text
      })),
      { role: 'user', content: userMessage }
    ];

    // 2. OpenAI
    if (provider === 'openai') {
      const key = config.openAiApiKey;
      if (!key) throw new Error('LLM_AUTH_ERROR_OPENAI');
      return await this.callOpenAiCompatible(
        'https://api.openai.com/v1/chat/completions',
        'gpt-4o-mini',
        key,
        messages,
        'OPENAI'
      );
    }

    // 3. DeepSeek
    if (provider === 'deepseek') {
      const key = config.deepseekApiKey || config.openAiApiKey;
      if (!key) throw new Error('LLM_AUTH_ERROR_DEEPSEEK');
      return await this.callOpenAiCompatible(
        'https://api.deepseek.com/chat/completions',
        'deepseek-chat',
        key,
        messages,
        'DEEPSEEK'
      );
    }

    // 4. Groq
    if (provider === 'groq') {
      const key = config.groqApiKey || config.openAiApiKey;
      if (!key) throw new Error('LLM_AUTH_ERROR_GROQ');
      return await this.callOpenAiCompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        'llama-3.3-70b-versatile',
        key,
        messages,
        'GROQ'
      );
    }

    // 5. Mistral AI
    if (provider === 'mistral') {
      const key = config.mistralApiKey;
      if (!key) throw new Error('LLM_AUTH_ERROR_MISTRAL');
      return await this.callOpenAiCompatible(
        'https://api.mistral.ai/v1/chat/completions',
        'mistral-large-latest',
        key,
        messages,
        'MISTRAL'
      );
    }

    // 6. Anthropic Claude
    if (provider === 'anthropic') {
      const key = config.anthropicApiKey;
      if (!key) throw new Error('LLM_AUTH_ERROR_ANTHROPIC');
      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 1024,
            system: systemPrompt,
            messages: [
              ...history.map((m) => ({
                role: m.role === 'model' ? 'assistant' : 'user',
                content: m.text
              })),
              { role: 'user', content: userMessage }
            ]
          })
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error('LLM_AUTH_ERROR_ANTHROPIC');
        }
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`LLM_ERROR_ANTHROPIC (${response.status}): ${errText}`);
        }
        const data = await response.json();
        const textContent = data.content?.find((c: any) => c.type === 'text')?.text;
        return textContent || 'Ответ от Anthropic не получен.';
      } catch (e: any) {
        if (e.message?.includes('LLM_AUTH_ERROR')) throw e;
        throw new Error('LLM_ERROR_ANTHROPIC: ' + (e.message || 'Ошибка Anthropic Claude API'));
      }
    }

    // 7. Custom OpenAI-Compatible endpoint
    if (provider === 'custom') {
      const url = config.customLlmUrl || 'https://api.openai.com/v1/chat/completions';
      const model = config.customLlmModel || 'gpt-4o-mini';
      const key = config.openAiApiKey || 'sk-custom';
      return await this.callOpenAiCompatible(url, model, key, messages, 'CUSTOM');
    }

    // Default fallback
    return 'Неизвестный провайдер ИИ.';
  }

  private static async callOpenAiCompatible(
    url: string,
    model: string,
    apiKey: string,
    messages: { role: string; content: string }[],
    providerName: string
  ): Promise<string> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7
        })
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(`LLM_AUTH_ERROR_${providerName}`);
      }

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`LLM_ERROR_${providerName} (${response.status}): ${errText}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || 'Ответ от ИИ не получен.';
    } catch (e: any) {
      if (e.message?.includes('LLM_AUTH_ERROR')) {
        throw e;
      }
      throw new Error(`LLM_ERROR_${providerName}: ` + (e.message || 'Ошибка сетевого запроса'));
    }
  }
}
