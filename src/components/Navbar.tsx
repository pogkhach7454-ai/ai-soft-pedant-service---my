import React from 'react';
import { TabType } from '../types';
import { FileText, Wrench, Layers, Sparkles, CircleCheck as CheckCircle2, Copy, Check, ShieldCheck, FileSliders as Sliders, Mic, MessageSquare, RotateCcw, Cpu, PackageCheck, Bot } from 'lucide-react';

interface NavbarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onCopyMasterPrompt: () => void;
  copiedMaster: boolean;
  projectName: string;
  projectVersion: string;
  onResetDemoData?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onCopyMasterPrompt,
  copiedMaster,
  projectName,
  projectVersion,
  onResetDemoData
}) => {
  const tabs = [
    {
      id: 'voice_chat' as TabType,
      label: 'Голосовой AI-Консультант',
      subtitle: 'Realtime Voice API + Gemini',
      icon: <Bot className="w-4 h-4 text-emerald-400" />
    },
    {
      id: 'diag' as TabType,
      label: 'AI-Диагностика и Калькулятор',
      subtitle: 'Расчет цены/времени + запчасти',
      icon: <Cpu className="w-4 h-4 text-indigo-400" />
    },
    {
      id: 'qa' as TabType,
      label: 'Педант-Контроль качества (QA SLA)',
      subtitle: '10 пунктов и блокировка брака',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />
    },
    {
      id: 'crm' as TabType,
      label: 'CRM Тикетов и Склад',
      subtitle: 'Канбан ремонтов + алерт остатка',
      icon: <Layers className="w-4 h-4 text-blue-400" />
    },
    {
      id: 'assistant' as TabType,
      label: 'AI-Ассистент Инженера',
      subtitle: 'База знаний по схемам и ошибкам',
      icon: <Bot className="w-4 h-4 text-purple-400" />
    },
    {
      id: 'dialogue' as TabType,
      label: 'Аудио-Приемка и Диалоги',
      subtitle: 'Диалоги Заказчика, ИИ и Запись',
      icon: <Mic className="w-4 h-4 text-rose-400" />
    },
    {
      id: 'plan' as TabType,
      label: 'Пошаговый план ТЗ',
      subtitle: '7 шагов генерации для AI Studio',
      icon: <FileText className="w-4 h-4 text-amber-400" />
    },
    {
      id: 'builder' as TabType,
      label: 'Конструктор ТЗ',
      subtitle: 'Генератор документа и промпта',
      icon: <Sliders className="w-4 h-4 text-teal-400" />
    },
    {
      id: 'prompts' as TabType,
      label: 'База промптов',
      subtitle: '8 готовых шаблонов AI Studio',
      icon: <Sparkles className="w-4 h-4 text-yellow-400" />
    }
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      {/* ПРИОРИТЕТНЫЙ ВЕРХНИЙ ЗАГОЛОВОК СЕРВИСА ОБСЛУЖИВАНИЯ И РЕМОНТА */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-emerald-950 px-4 py-1.5 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
              Главный Контур
            </span>
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-white uppercase">
              AI Сервис обслуживание и ремонта
            </span>
          </div>
          <div className="text-xs text-slate-300 font-medium flex items-center space-x-3">
            <span>Экосистема: <strong className="text-indigo-300">{projectName || 'AI SOFT PEDANT SERVICE'}</strong></span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-emerald-400">«Педант-Контроль + ИИ-Диагностика»</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-blue-600 to-emerald-600 flex items-center justify-center shadow-inner">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base sm:text-lg tracking-tight text-white">
                  AI Сервис обслуживание и ремонта
                </span>
                <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  {projectVersion || 'v2.5'}
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Интеграция @google/genai • Диалоги заказчика и ИИ • Педантичный SLA контроль качества • CRM
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {onResetDemoData && (
              <button
                onClick={onResetDemoData}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
                title="Сбросить и обновить демо-данные СЦ Педант в LocalStorage"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden lg:inline">Сброс LocalStorage</span>
              </button>
            )}

            <button
              onClick={onCopyMasterPrompt}
              className="inline-flex items-center space-x-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-sm active:scale-98"
              title="Скопировать готовый Идеальный Мастер-Промпт для Google AI Studio Build"
            >
              {copiedMaster ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-200">Мастер-Промпт скопирован!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Скопировать Мастер-Промпт</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto pb-2 pt-1 border-t border-slate-800/80 no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <span className={isActive ? 'text-indigo-400' : 'text-slate-400'}>
                  {tab.icon}
                </span>
                <div className="text-left">
                  <div className="leading-tight font-bold">{tab.label}</div>
                  <div className="text-[10px] text-slate-400 font-normal hidden md:block">
                    {tab.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
