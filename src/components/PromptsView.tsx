import React, { useState } from 'react';
import { PromptTemplateItem } from '../types';
import { PROMPTS_LIBRARY } from '../data/promptsLibrary';
import { Sparkles, Copy, Check, Tag, Code, Search, ListFilter as Filter } from 'lucide-react';

export const PromptsView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'Все промпты (8)' },
    { id: 'initial-app', label: 'Инициализация и Архитектура' },
    { id: 'ai-feature', label: 'ИИ-Диагностика и Ассистент' },
    { id: 'qa-module', label: 'Педант-Контроль (SLA QA)' },
    { id: 'ui-styling', label: 'Anti-Slop Дизайн UI' }
  ];

  const handleCopyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const filteredPrompts = PROMPTS_LIBRARY.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Библиотека готовых шаблонов</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
          База промптов AI SOFT PEDANT для Google AI Studio
        </h1>
        <p className="text-slate-300 text-sm mt-1 max-w-3xl">
          8 протестированных шаблонов промптов для пошаговой сборки проекта от инициализации до подключения Gemini 2.5 Flash, контроля качества Педант и чистого Anti-Slop дизайна.
        </p>

        {/* Filter Bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Поиск по промптам..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Prompts list */}
      <div className="grid grid-cols-1 gap-5">
        {filteredPrompts.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 hover:border-slate-300 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  {item.tags.map((tag, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 uppercase tracking-wider">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  <strong>Назначение:</strong> {item.useCase} • {item.description}
                </p>
              </div>

              <button
                onClick={() => handleCopyPrompt(item.id, item.prompt)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm shrink-0"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Скопировано!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Скопировать промпт</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <div className="absolute right-3 top-3 px-2 py-1 rounded bg-slate-800/80 text-[10px] font-mono text-slate-400">
                AI Studio Prompt
              </div>
              <pre className="p-4 sm:p-5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto whitespace-pre-wrap">
                <code>{item.prompt}</code>
              </pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
