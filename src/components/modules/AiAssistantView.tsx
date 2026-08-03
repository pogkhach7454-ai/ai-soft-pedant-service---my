import React, { useState } from 'react';
import { INITIAL_ASSISTANT_FAQ } from '../../data/demoData';
import { GeminiAiService } from '../../utils/geminiAiService';
import { Sparkles, Send, Circle as HelpCircle, FileCode, Wrench, Bot, User, BookOpen } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'engineer';
  text: string;
  time: string;
}

export const AiAssistantView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: 'Приветствую, коллега! Я — AI-Ассистент ведущего BGA-инженера СЦ «Педант» (модель gemini-2.5-flash). Я готов подсказать по схемам, резисторам, термопрофилям пайки, линиям I2C/SPI и типовым аппаратным неисправностям техники Apple, Samsung и других брендов. Задайте вопрос или выберите из регламентов ниже.',
      time: '12:00'
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [activeFaqIdx, setActiveFaqIdx] = useState<number | null>(0);

  const quickQuestions = [
    'Почему не включается iPhone 15 Pro, потребление 0.05А при нажатии кнопки?',
    'Какое нормальное сопротивление на VDD_MAIN у iPhone 15?',
    'Как правильно протестировать влагозащиту после замены экрана?',
    'Схема цепи заряда USB-PD CD3217 на MacBook Air M3'
  ];

  const handleSendQuestion = async (questionText?: string) => {
    const q = questionText || inputQuestion;
    if (!q.trim() || loading) return;

    const newEngMsg: ChatMessage = {
      id: `eng-${Date.now()}`,
      sender: 'engineer',
      text: q,
      time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newEngMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const faqContexts = INITIAL_ASSISTANT_FAQ.map((f) => `${f.question}: ${f.answer}`);
      const aiResponse = await GeminiAiService.askEngineeringAssistant(q, faqContexts);

      const newAiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiResponse,
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, newAiMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>@google/genai • gemini-2.5-flash</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              AI-Ассистент Инженера/Мастера
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              База знаний по схемам, аппаратным ошибкам и BGA-пайке. Мгновенные инженерные консультации по регламентам СЦ «Педант».
            </p>
          </div>
          <div className="flex items-center space-x-3 text-xs bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700">
            <BookOpen className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <div className="font-semibold text-slate-200">База знаний Педант 2.5</div>
              <div className="text-slate-400">Схемы и типовые болячки</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Knowledge Base FAQ */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <FileCode className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                Регламенты и аппаратные FAQ
              </h2>
            </div>

            <div className="space-y-2">
              {INITIAL_ASSISTANT_FAQ.map((faq, idx) => {
                const isSelected = activeFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border transition-all overflow-hidden ${
                      isSelected
                        ? 'border-indigo-300 bg-indigo-50/50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFaqIdx(isSelected ? null : idx)}
                      className="w-full p-3.5 text-left flex items-center justify-between font-semibold text-xs text-slate-900"
                    >
                      <span>{faq.question}</span>
                      <span className="text-indigo-600 text-sm">{isSelected ? '−' : '+'}</span>
                    </button>
                    {isSelected && (
                      <div className="px-3.5 pb-3.5 pt-1 text-xs text-slate-700 leading-relaxed border-t border-indigo-100/60 font-mono bg-white/70">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                Задать быстрый вопрос в чат:
              </div>
              <div className="space-y-1.5">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendQuestion(q)}
                    className="w-full text-left text-xs px-3 py-2 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition-colors"
                  >
                    → {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Interactive Engineer Chat */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[640px]">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-indigo-600" />
              <span className="font-bold text-sm text-slate-900">Инженерный чат AI-Педант</span>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
              Онлайн • BGA-Эксперт
            </span>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start space-x-3 ${
                  m.sender === 'engineer' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    m.sender === 'ai'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-white'
                  }`}
                >
                  {m.sender === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'ai'
                      ? 'bg-slate-50 border border-slate-200 text-slate-800 font-mono'
                      : 'bg-indigo-600 text-white font-sans'
                  }`}
                >
                  <div className="whitespace-pre-line">{m.text}</div>
                  <div
                    className={`text-[10px] mt-2 text-right ${
                      m.sender === 'ai' ? 'text-slate-400' : 'text-indigo-200'
                    }`}
                  >
                    {m.time}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-3 text-slate-400 text-xs py-2">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
                <span>AI-Ассистент анализирует схемы и регламенты...</span>
              </div>
            )}
          </div>

          {/* Input form */}
          <div className="p-4 border-t border-slate-200 bg-slate-50">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuestion();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={inputQuestion}
                onChange={(e) => setInputQuestion(e.target.value)}
                placeholder="Задайте вопрос инженера (например: номинал резистора на I2C, схема заряда iPhone 15)..."
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={loading || !inputQuestion.trim()}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-98 disabled:opacity-40 flex items-center space-x-1.5"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Отправить</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
