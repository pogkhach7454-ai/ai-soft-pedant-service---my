import React, { useState } from 'react';
import { PlanStep } from '../types';
import { Target, Cpu, Layers, Sparkles, LayoutGrid as Layout, Database, Flag, CircleCheck as CheckCircle2, Circle, Copy, Check, ChevronRight, Info } from 'lucide-react';

interface PlanViewProps {
  steps: PlanStep[];
  onToggleChecklist: (stepId: number, checkId: string) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Target: <Target className="w-5 h-5 text-indigo-600" />,
  Cpu: <Cpu className="w-5 h-5 text-blue-600" />,
  Layers: <Layers className="w-5 h-5 text-emerald-600" />,
  Sparkles: <Sparkles className="w-5 h-5 text-amber-600" />,
  Layout: <Layout className="w-5 h-5 text-purple-600" />,
  Database: <Database className="w-5 h-5 text-cyan-600" />,
  Flag: <Flag className="w-5 h-5 text-rose-600" />
};

export const PlanView: React.FC<PlanViewProps> = ({ steps, onToggleChecklist }) => {
  const [activeStepId, setActiveStepId] = useState<number>(1);
  const [copiedPromptId, setCopiedPromptId] = useState<number | null>(null);

  const activeStep = steps.find(s => s.id === activeStepId) || steps[0];

  const handleCopyPrompt = (id: number, text?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2500);
  };

  const calculateProgress = () => {
    let total = 0;
    let completed = 0;
    steps.forEach(s => {
      s.checklist.forEach(c => {
        total += 1;
        if (c.completed) completed += 1;
      });
    });
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Регламент Google AI Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Пошаговый план генерации ТЗ и проекта «AI SOFT PEDANT SERVICE»
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-3xl">
              7 последовательных этапов для создания профессионального ПО сервисных центров в среде Google AI Studio Build без сбоев, галлюцинаций ИИ и избыточного «AI-слопа».
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 min-w-[200px] text-center">
            <div className="text-xs text-slate-400 font-medium">Готовность спецификаций</div>
            <div className="text-3xl font-extrabold text-emerald-400 mt-1 font-mono">
              {calculateProgress()}%
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${calculateProgress()}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Timeline / Right Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step Selector List */}
        <div className="lg:col-span-4 space-y-2">
          {steps.map((step) => {
            const isActive = step.id === activeStepId;
            const completedCount = step.checklist.filter(c => c.completed).length;
            const totalCount = step.checklist.length;
            const isDone = completedCount === totalCount && totalCount > 0;

            return (
              <button
                key={step.id}
                onClick={() => setActiveStepId(step.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start justify-between ${
                  isActive
                    ? 'bg-white border-indigo-600 ring-2 ring-indigo-500/10 shadow-md'
                    : 'bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    isActive ? 'bg-indigo-50 border border-indigo-100' : 'bg-slate-50 border border-slate-100'
                  }`}>
                    {ICON_MAP[step.iconName] || <Target className="w-5 h-5 text-indigo-600" />}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-mono font-bold ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                        ШАГ {step.id}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          <Check className="w-3 h-3 mr-0.5" /> 100%
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                      {step.title.replace(/Шаг \d+\.\s*/, '')}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {step.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 shrink-0 mt-1 ${isActive ? 'text-indigo-600' : 'text-slate-300'}`} />
              </button>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          {/* Header of Active Step */}
          <div className="flex items-start justify-between border-b border-slate-100 pb-5">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                {ICON_MAP[activeStep.iconName] || <Target className="w-6 h-6 text-indigo-600" />}
              </div>
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                  {activeStep.outputSectionName}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {activeStep.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {activeStep.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* AI Studio Relevance Badge */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 flex items-start space-x-3">
            <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
                Специфика работы в Google AI Studio:
              </div>
              <p className="text-xs sm:text-sm text-indigo-950 mt-1 leading-relaxed">
                {activeStep.aiStudioRelevance}
              </p>
            </div>
          </div>

          {/* Detailed Content rendered cleanly */}
          <div className="prose prose-slate max-w-none text-sm leading-relaxed text-slate-700 space-y-4">
            {activeStep.detailedContent.split('\n\n').map((para, idx) => (
              <div key={idx} className="space-y-2">
                {para.split('\n').map((line, i) => {
                  if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-base font-bold text-slate-900 pt-2">{line.replace('### ', '')}</h3>;
                  }
                  if (line.startsWith('- ')) {
                    return (
                      <div key={i} className="flex items-start space-x-2 pl-2">
                        <span className="text-indigo-500 font-bold">•</span>
                        <span>{line.replace('- ', '')}</span>
                      </div>
                    );
                  }
                  if (line.startsWith('**Цель этапа:**')) {
                    return (
                      <div key={i} className="p-3 bg-slate-50 border-l-4 border-indigo-600 text-slate-900 font-medium rounded-r-lg">
                        {line}
                      </div>
                    );
                  }
                  return <p key={i}>{line}</p>;
                })}
              </div>
            ))}
          </div>

          {/* Interactive Checklist */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
              Чек-лист готовности спецификаций шага:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeStep.checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onToggleChecklist(activeStep.id, item.id)}
                  className={`flex items-start space-x-3 p-3.5 rounded-xl border text-left transition-all ${
                    item.completed
                      ? 'bg-emerald-50/50 border-emerald-200 text-slate-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className="shrink-0 mt-0.5">
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </span>
                  <span className={`text-xs sm:text-sm font-medium ${item.completed ? 'line-through text-slate-500' : ''}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Example Prompt Box */}
          {activeStep.examplePrompt && (
            <div className="border-t border-slate-100 pt-5">
              <div className="bg-slate-900 rounded-xl p-4 sm:p-5 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-mono font-semibold text-amber-400 uppercase tracking-wider">
                      Рекомендуемый промпт для AI Studio
                    </span>
                    <h4 className="text-sm font-bold text-white mt-0.5">
                      {activeStep.examplePrompt.title}
                    </h4>
                  </div>
                  <button
                    onClick={() => handleCopyPrompt(activeStep.id, activeStep.examplePrompt?.promptText)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-all"
                  >
                    {copiedPromptId === activeStep.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Скопировать</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="text-xs text-slate-300">
                  {activeStep.examplePrompt.description}
                </div>
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-emerald-300 leading-relaxed overflow-x-auto">
                  {activeStep.examplePrompt.promptText}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
