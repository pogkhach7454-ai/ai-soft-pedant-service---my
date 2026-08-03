import React, { useState } from 'react';
import { TzConfig, TzDocument } from '../types';
import { generateTzDocument, generateMasterPrompt } from '../utils/tzGenerator';
import { FileSliders as Sliders, FileText, Download, Printer, Copy, Check, Sparkles, SquareCheck as CheckSquare, Square, Wrench, ShieldAlert, Cpu } from 'lucide-react';

interface BuilderViewProps {
  config: TzConfig;
  onChangeConfig: (newConfig: TzConfig) => void;
  onCopyMasterPrompt: () => void;
  copiedMaster: boolean;
}

export const BuilderView: React.FC<BuilderViewProps> = ({
  config,
  onChangeConfig,
  onCopyMasterPrompt,
  copiedMaster
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>('sec-1');
  const tzDoc: TzDocument = generateTzDocument(config);

  const activeSection = tzDoc.sections.find(s => s.id === activeSectionId) || tzDoc.sections[0];

  const handleToggleModule = (modId: string) => {
    const exists = config.selectedModules.includes(modId);
    const newMods = exists
      ? config.selectedModules.filter(m => m !== modId)
      : [...config.selectedModules, modId];
    onChangeConfig({ ...config, selectedModules: newMods });
  };

  const handleDownloadMarkdown = () => {
    let md = `# ${tzDoc.title}\n## ${tzDoc.subtitle}\n**Дата генерации:** ${tzDoc.generatedDate} | **Версия:** ${tzDoc.version}\n\n---\n\n`;
    tzDoc.sections.forEach(sec => {
      md += `${sec.content}\n\n---\n\n`;
    });
    md += `## МАСТЕР-ПРОМПТ ДЛЯ GOOGLE AI STUDIO:\n\`\`\`text\n${tzDoc.masterPromptForAiStudio}\n\`\`\`\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TZ_AI_SOFT_PEDANT_${tzDoc.version.replace('.', '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(tzDoc, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TZ_AI_SOFT_PEDANT_${tzDoc.version.replace('.', '_')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 mb-2">
            <Sliders className="w-3.5 h-3.5" />
            <span>Интерактивный Конструктор ТЗ</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Генератор Технического Задания (ГОСТ 34 + AI Studio)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Настройте параметры проекта, выберите архитектуру и модули — система автоматически соберет ТЗ для печати или экспорта в AI Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Download className="w-4 h-4 text-slate-300" />
            <span>Скачать ТЗ (.md)</span>
          </button>
          <button
            onClick={handleDownloadJson}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-all"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>JSON (.json)</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold shadow-sm transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Печать ТЗ</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Column */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Wrench className="w-4 h-4 text-indigo-600" />
            <span>Параметры сервиса AI SOFT PEDANT</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="tz-project-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Название проекта:
              </label>
              <input
                id="tz-project-name"
                type="text"
                value={config.projectName}
                onChange={(e) => onChangeConfig({ ...config, projectName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tz-project-version" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Версия ТЗ:
                </label>
                <input
                  id="tz-project-version"
                  type="text"
                  value={config.projectVersion}
                  onChange={(e) => onChangeConfig({ ...config, projectVersion: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                />
              </div>
              <div>
                <label htmlFor="tz-detail-level" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Детализация:
                </label>
                <select
                  id="tz-detail-level"
                  value={config.detailLevel}
                  onChange={(e) => onChangeConfig({ ...config, detailLevel: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                >
                  <option value="pedantic">Педантичная (SLA)</option>
                  <option value="standard">Стандартная</option>
                  <option value="executive">Краткая (Для руководства)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="tz-ai-model" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Модель ИИ для AI Studio:
              </label>
              <select
                id="tz-ai-model"
                value={config.aiModel}
                onChange={(e) => onChangeConfig({ ...config, aiModel: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Скорость и JSON)</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Схемы и рассуждения)</option>
                <option value="gemini-2.0-flash">Gemini 2.0 Flash (Базовая версия)</option>
              </select>
            </div>

            <div>
              <label htmlFor="tz-architecture" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Архитектура приложения:
              </label>
              <select
                id="tz-architecture"
                value={config.architecture}
                onChange={(e) => onChangeConfig({ ...config, architecture: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              >
                <option value="client-spa">Client-Side SPA (React + Vite + localStorage)</option>
                <option value="fullstack-express">Full-stack (Express.ts + Серверные API-ключи)</option>
                <option value="pwa-offline">PWA (Оффлайн-работа мастеров на складе)</option>
              </select>
            </div>

            {/* Включение модулей */}
            <div className="border-t border-slate-100 pt-3">
              <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Включаемые модули в ТЗ:
              </span>
              <div className="space-y-2">
                {[
                  { id: 'diag', label: '1) AI-Диагност и Калькулятор' },
                  { id: 'qa', label: '2) Педант-Контроль (QA SLA)' },
                  { id: 'crm', label: '3) CRM тикетов и Склад SKU' },
                  { id: 'assistant', label: '4) AI-Ассистент инженера' }
                ].map(mod => {
                  const checked = config.selectedModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleToggleModule(mod.id)}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-800 text-left"
                    >
                      <span>{mod.label}</span>
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Безопасность */}
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Включить раздел безопасности (API Secrets):</span>
              <input
                type="checkbox"
                checked={config.includeSecuritySection}
                onChange={(e) => onChangeConfig({ ...config, includeSecuritySection: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* TZ Document Viewer & Master Prompt */}
        <div className="lg:col-span-8 space-y-6">
          {/* Master Prompt Ready Card */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold">Идеальный Мастер-Промпт (сгенерирован по ТЗ)</h3>
              </div>
              <button
                onClick={onCopyMasterPrompt}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm"
              >
                {copiedMaster ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Скопировано в буфер</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Скопировать для AI Studio</span>
                  </>
                )}
              </button>
            </div>
            <div className="mt-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 font-mono text-xs text-emerald-300 leading-relaxed overflow-x-auto max-h-56">
              {tzDoc.masterPromptForAiStudio}
            </div>
          </div>

          {/* Sections Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                  Документ: {tzDoc.version}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {tzDoc.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {tzDoc.generatedDate}
              </span>
            </div>

            {/* Section button tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-4">
              {tzDoc.sections.map(sec => (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeSectionId === sec.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sec.title.split('(')[0].trim()}
                </button>
              ))}
            </div>

            {/* Section Content */}
            <div className="py-2">
              <h4 className="text-base font-bold text-slate-900 mb-3">
                {activeSection.title}
              </h4>
              <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed space-y-3">
                {activeSection.content.split('\n\n').map((block, idx) => {
                  if (block.startsWith('```')) {
                    const codeText = block.replace(/```(typescript|text)?\n?/g, '');
                    return (
                      <pre key={idx} className="p-4 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs overflow-x-auto">
                        <code>{codeText}</code>
                      </pre>
                    );
                  }
                  return (
                    <div key={idx} className="space-y-2">
                      {block.split('\n').map((line, i) => {
                        if (line.startsWith('### ')) {
                          return <h5 key={i} className="text-sm font-bold text-slate-900 pt-2">{line.replace('### ', '')}</h5>;
                        }
                        if (line.startsWith('- ')) {
                          return (
                            <div key={i} className="flex items-start space-x-2 pl-2">
                              <span className="text-indigo-500 font-bold">•</span>
                              <span>{line.replace('- ', '')}</span>
                            </div>
                          );
                        }
                        return <p key={i}>{line}</p>;
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
