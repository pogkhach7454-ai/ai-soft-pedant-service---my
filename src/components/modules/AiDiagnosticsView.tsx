import React, { useState } from 'react';
import { PartItem, RepairTicket } from '../../types';
import { GeminiAiService, AiDiagnosticResult } from '../../utils/geminiAiService';
import { PedantStorage } from '../../utils/storage';
import { Cpu, Sparkles, CircleCheck as CheckCircle2, TriangleAlert as AlertTriangle, Clock, DollarSign, Layers, Wrench, CirclePlus as PlusCircle, ArrowRight, ShieldCheck, PackageCheck } from 'lucide-react';

interface AiDiagnosticsViewProps {
  inventory: PartItem[];
  onTicketCreated?: () => void;
  onNavigateToCrm?: () => void;
}

export const AiDiagnosticsView: React.FC<AiDiagnosticsViewProps> = ({
  inventory,
  onTicketCreated,
  onNavigateToCrm
}) => {
  const [deviceType, setDeviceType] = useState<string>('Смартфон');
  const [brand, setBrand] = useState<string>('Apple');
  const [model, setModel] = useState<string>('iPhone 15 Pro');
  const [symptom, setSymptom] = useState<string>('Разбит экран, нет изображения, сенсор не реагирует');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AiDiagnosticResult | null>(null);
  const [ticketCreatedMessage, setTicketCreatedMessage] = useState<string | null>(null);

  const symptomPresets = [
    'Разбит экран, нет изображения, сенсор не реагирует',
    'Быстро разряжается, сильно греется при беспроводной зарядке',
    'Не включается после подключения зарядного устройства стороннего производителя',
    'Не работает Face ID, порт Type-C заряжает только в одном положении',
    'Упал в воду, нет звука полифонического динамика'
  ];

  const handleRunDiagnosis = async () => {
    setLoading(true);
    setResult(null);
    setTicketCreatedMessage(null);
    try {
      const diagResult = await GeminiAiService.analyzeRepairSymptom(
        deviceType,
        brand,
        model,
        symptom,
        inventory
      );
      setResult(diagResult);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicketFromDiagnosis = () => {
    if (!result) return;
    const currentTickets = PedantStorage.getTickets();
    const nextNum = currentTickets.length + 4091;
    const newTicket: RepairTicket = {
      id: `tick-${Date.now()}`,
      ticketNumber: `PED-${nextNum}`,
      clientName: 'Новый Заказчик СЦ',
      device: `${brand} ${model} (${deviceType})`,
      symptom: symptom,
      status: 'new',
      technician: 'Илья Макаров (Мастер-Педант 1 кат.)',
      estimatedCost: result.estimatedCost,
      createdAt: new Date().toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    const updated = [newTicket, ...currentTickets];
    PedantStorage.saveTickets(updated);
    setTicketCreatedMessage(`Тикет ${newTicket.ticketNumber} на сумму ${result.estimatedCost.toLocaleString('ru-RU')} ₽ успешно создан в CRM!`);
    if (onTicketCreated) onTicketCreated();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>@google/genai • gemini-2.5-flash</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              AI-Диагностика и Калькулятор ремонта
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Интеллектуальный расчет стоимости ремонта точностью до рубля, оценка трудоемкости в минутах и автоматический подбор оригинальных запчастей со склада СЦ «Педант».
            </p>
          </div>
          <div className="flex items-center space-x-3 text-xs bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="font-semibold text-slate-200">Гарантия точности SLA</div>
              <div className="text-slate-400">Калькуляция по регламенту 2026</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Presets */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
              <Wrench className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Параметры устройства и симптомы</h2>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Тип техники</label>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="Смартфон">Смартфон</option>
                  <option value="Ноутбук">Ноутбук</option>
                  <option value="Планшет">Планшет</option>
                  <option value="Смарт-часы">Смарт-часы</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Бренд</label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="Xiaomi">Xiaomi</option>
                  <option value="Huawei">Huawei</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Модель</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="iPhone 15 Pro"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Описание поломки со слов заказчика
              </label>
              <textarea
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                rows={3}
                placeholder="Опишите симптомы (например: разбит экран, быстро разряжается, не заряжается)..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-500 mb-2">Быстрый выбор типовых неисправностей:</span>
              <div className="flex flex-wrap gap-2">
                {symptomPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSymptom(preset)}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition-colors text-left"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleRunDiagnosis}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-md active:scale-98 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Выполняется AI-расчет стоимости и запчастей...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Запустить AI-диагностику и расчет цены</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Results & SKU Parts Matching */}
        <div className="lg:col-span-6 space-y-6">
          {!result && !loading && (
            <div className="bg-slate-50 rounded-2xl p-8 border border-dashed border-slate-300 flex flex-col items-center justify-center text-center space-y-3 h-full min-h-[360px]">
              <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Ожидание запуска AI-диагностики</h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Выберите устройство и симптом слева, затем нажмите кнопку запуска. Система выполнит расчет цены точностью до рубля и сверит остатки на складе.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4 h-full min-h-[360px]">
              <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center animate-pulse">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">Анализ инженерного регламента...</h3>
                <p className="text-xs text-slate-500">
                  Сопоставляем симптом с базой знаний BGA-инженеров и остатками комплектующих
                </p>
              </div>
            </div>
          )}

          {result && !loading && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
                    Результат AI-Диагностики
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {brand} {model} ({deviceType})
                  </h3>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Уверенность AI: {result.confidence}%
                </span>
              </div>

              {/* Diagnosis text */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Инженерное заключение</div>
                <p className="text-sm text-slate-800 leading-relaxed font-medium">
                  {result.diagnosis}
                </p>
              </div>

              {/* Price and time grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-indigo-50/70 rounded-xl p-4 border border-indigo-100">
                  <div className="text-xs font-semibold text-indigo-600 uppercase mb-1 flex items-center space-x-1.5">
                    <DollarSign className="w-4 h-4" />
                    <span>Итоговая цена</span>
                  </div>
                  <div className="text-2xl font-extrabold text-indigo-950">
                    {result.estimatedCost.toLocaleString('ru-RU')} ₽
                  </div>
                  <div className="text-[11px] text-indigo-700 mt-1">
                    Работа: {result.laborCost.toLocaleString('ru-RU')} ₽ | Запчасти: {result.partsCost.toLocaleString('ru-RU')} ₽
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-600 uppercase mb-1 flex items-center space-x-1.5">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span>Норматив времени</span>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900">
                    {result.estimatedTimeMinutes} мин.
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    С учетом разборки и вакуумной проклейки
                  </div>
                </div>
              </div>

              {/* Required parts SKU */}
              <div>
                <div className="text-xs font-semibold text-slate-600 uppercase mb-2 flex items-center space-x-1.5">
                  <PackageCheck className="w-4 h-4 text-indigo-600" />
                  <span>Необходимые оригинальные запчасти со склада:</span>
                </div>
                <div className="space-y-2">
                  {result.requiredPartSkus.length > 0 ? (
                    result.requiredPartSkus.map((sku, idx) => {
                      const partInStock = inventory.find((p) => p.sku === sku);
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                        >
                          <div>
                            <span className="font-mono font-bold text-slate-900 mr-2">{sku}</span>
                            <span className="text-slate-700">{partInStock ? partInStock.name : 'Оригинальный компонент'}</span>
                          </div>
                          {partInStock ? (
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                partInStock.stockCount <= partInStock.minThreshold
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                  : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              }`}
                            >
                              Остаток: {partInStock.stockCount} шт.
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-semibold">
                              Под заказ
                            </span>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-xs text-slate-500 italic py-2">
                      Запчасти не требуются (только работа мастера / пайка).
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button: Create ticket */}
              <div className="pt-2">
                {ticketCreatedMessage ? (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-medium">{ticketCreatedMessage}</span>
                    </div>
                    {onNavigateToCrm && (
                      <button
                        onClick={onNavigateToCrm}
                        className="underline font-bold hover:text-emerald-950 shrink-0"
                      >
                        Перейти в CRM →
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={handleCreateTicketFromDiagnosis}
                    className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-all shadow-md active:scale-98 flex items-center justify-center space-x-2"
                  >
                    <PlusCircle className="w-4 h-4 text-emerald-400" />
                    <span>Создать тикет ремонта в CRM с этой диагностикой</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
