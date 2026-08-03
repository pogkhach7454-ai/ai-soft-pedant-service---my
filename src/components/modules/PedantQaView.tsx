import React, { useState, useEffect } from 'react';
import { QaChecklistItem } from '../../types';
import { PedantStorage } from '../../utils/storage';
import { ShieldCheck, CircleCheck as CheckCircle2, TriangleAlert as AlertTriangle, Circle as XCircle, Save, RotateCcw, Check, FileSpreadsheet } from 'lucide-react';

export const PedantQaView: React.FC = () => {
  const [checklist, setChecklist] = useState<QaChecklistItem[]>([]);
  const [savedMessage, setSavedMessage] = useState<boolean>(false);

  useEffect(() => {
    setChecklist(PedantStorage.getQaChecklist());
  }, []);

  const handleToggle = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, passed: !item.passed } : item))
    );
  };

  const handleNotesChange = (id: string, notes: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes } : item))
    );
  };

  const handleSave = () => {
    PedantStorage.saveQaChecklist(checklist);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  const handleReset = () => {
    PedantStorage.resetAllToDemo();
    setChecklist(PedantStorage.getQaChecklist());
  };

  // 100-point SLA score formula
  const calculatePedantScore = () => {
    let score = 100;
    checklist.forEach((item) => {
      if (!item.passed) {
        score -= item.critical ? 20 : 10;
      }
    });
    return Math.max(0, score);
  };

  const hasCriticalFail = checklist.some((item) => !item.passed && item.critical);
  const pedantScore = calculatePedantScore();
  const isBlocked = hasCriticalFail || pedantScore < 80;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Регламент SLA 10/10 • Педантичный Контроль</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Педант-Контроль качества (QA SLA)
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Интерактивный 10-пунктовый чек-лист инженера-контролера. Автоматический расчет 100-балльного Индекса Педанта и блокировка выдачи устройства при наличии брака.
            </p>
          </div>

          {/* Score Badge */}
          <div className="flex items-center space-x-4 bg-slate-800/90 p-4 rounded-2xl border border-slate-700">
            <div className="text-right">
              <div className="text-xs text-slate-400 font-semibold uppercase">Индекс качества</div>
              <div
                className={`text-3xl font-extrabold ${
                  isBlocked ? 'text-rose-400' : pedantScore === 100 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {pedantScore} / 100
              </div>
            </div>
            <div className="pl-4 border-l border-slate-700">
              {isBlocked ? (
                <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs sm:text-sm">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>ВЫДАЧА БЛОКИРОВАНА</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs sm:text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>ДОПУЩЕНО К ВЫДАЧЕ</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Blocking Alert Banner if critical fail or score < 80 */}
      {isBlocked && (
        <div className="bg-rose-50 border-2 border-rose-400 rounded-2xl p-6 text-rose-900 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-extrabold text-base sm:text-lg uppercase tracking-tight text-rose-950">
                ВНИМАНИЕ: БРАК / БЛОКИРОВКА ВЫДАЧИ ТЕХНИКИ
              </h3>
              <p className="text-xs sm:text-sm text-rose-800 mt-1">
                {hasCriticalFail
                  ? 'Обнаружен непройденный КРИТИЧЕСКИЙ пункт чек-листа! Выдача устройства клиенту строго запрещена регламентом СЦ «Педант».'
                  : 'Индекс качества ниже 80 баллов! Устройство требует доработки и повторного прохождения контроля.'}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="inline-block px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold uppercase tracking-wider">
              Статус: ОТКЛОНЕНО QA
            </span>
          </div>
        </div>
      )}

      {/* Checklist Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">10-пунктовый чек-лист выдачи СЦ «Педант»</h2>
            <p className="text-xs text-slate-500">
              Отметьте каждый пункт после финального тестирования. Изменения сохраняются в LocalStorage.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleReset}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 transition-colors flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить чек-лист</span>
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-sm flex items-center space-x-1.5"
            >
              {savedMessage ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Сохранено!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Сохранить в LocalStorage</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {checklist.map((item, idx) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                !item.passed ? (item.critical ? 'bg-rose-50/60' : 'bg-amber-50/60') : 'hover:bg-slate-50/50'
              }`}
            >
              <div className="flex items-start space-x-4">
                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    item.passed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 bg-white hover:border-slate-400'
                  }`}
                >
                  {item.passed && <Check className="w-4 h-4 stroke-[3]" />}
                </button>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-slate-400">#{idx + 1}</span>
                    <span className="text-xs font-semibold text-indigo-600 uppercase">
                      [{item.category}]
                    </span>
                    {item.critical && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-rose-100 text-rose-800 border border-rose-300">
                        КРИТИЧЕСКИЙ (-20 БАЛЛОВ)
                      </span>
                    )}
                    {!item.critical && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-slate-100 text-slate-600">
                        СТАНДАРТНЫЙ (-10 БАЛЛОВ)
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-1">{item.label}</p>
                </div>
              </div>

              {/* Notes input */}
              <div className="md:w-72 shrink-0">
                <input
                  type="text"
                  value={item.notes || ''}
                  onChange={(e) => handleNotesChange(item.id, e.target.value)}
                  placeholder="Примечание контролера..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
