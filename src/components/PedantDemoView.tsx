import React, { useState } from 'react';
import { 
  DiagnosticItem, 
  RepairTicket, 
  PartItem, 
  QaChecklistItem 
} from '../types';
import { 
  INITIAL_DIAGNOSTICS_CATALOG, 
  INITIAL_REPAIR_TICKETS, 
  INITIAL_PARTS_INVENTORY, 
  INITIAL_QA_CHECKLIST,
  INITIAL_ASSISTANT_FAQ 
} from '../data/demoData';
import { Wrench, CircleCheck as CheckCircle2, CircleAlert as AlertCircle, Search, Sparkles, Bot, Smartphone, Laptop, Tablet, Watch, CirclePlus as PlusCircle, ListFilter as Filter, Package, SquareCheck as CheckSquare, Square, Circle as HelpCircle, Send, RefreshCw, Clock, DollarSign } from 'lucide-react';

interface PedantDemoViewProps {
  onAddTicket?: (ticket: Omit<RepairTicket, 'id' | 'createdAt'>) => void;
}

export const PedantDemoView: React.FC<PedantDemoViewProps> = ({ onAddTicket }) => {
  const [activeModule, setActiveModule] = useState<'diag' | 'qa' | 'crm' | 'assistant'>('diag');

  // Diagnostic State
  const [selectedDeviceType, setSelectedDeviceType] = useState<'smartphone' | 'laptop' | 'tablet' | 'smartwatch'>('smartphone');
  const [symptomText, setSymptomText] = useState<string>('Разбит экран, нет изображения, вибро от кнопок есть');
  const [isAnalyzingDiag, setIsAnalyzingDiag] = useState<boolean>(false);
  const [diagResult, setDiagResult] = useState<DiagnosticItem | null>(INITIAL_DIAGNOSTICS_CATALOG[0]);

  // QA Checklist State
  const [qaItems, setQaItems] = useState<QaChecklistItem[]>(INITIAL_QA_CHECKLIST);

  // CRM & Inventory State
  const [tickets, setTickets] = useState<RepairTicket[]>(INITIAL_REPAIR_TICKETS);
  const [parts, setParts] = useState<PartItem[]>(INITIAL_PARTS_INVENTORY);
  const [ticketFilter, setTicketFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Assistant State
  const [assistantInput, setAssistantInput] = useState<string>('');
  const [assistantMessages, setAssistantMessages] = useState<{ id: string; sender: 'user' | 'ai'; text: string; timestamp: string }[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Добро пожаловать в Инженерную Базу Знаний «AI SOFT PEDANT». Я готов помочь с расшифровкой схем плат (iPhone, Samsung, MacBook), линиями питания и регламентами ремонта.',
      timestamp: '09:00'
    }
  ]);
  const [isAssistantLoading, setIsAssistantLoading] = useState<boolean>(false);

  // Calculate Pedant Score
  const calculatePedantScore = () => {
    const passedCount = qaItems.filter(item => item.passed).length;
    return Math.round((passedCount / qaItems.length) * 100);
  };

  const isCriticalFailed = qaItems.some(item => item.critical && !item.passed);

  const handleToggleQaItem = (id: string) => {
    setQaItems(prev => prev.map(item => item.id === id ? { ...item, passed: !item.passed } : item));
  };

  const handleRunAiDiagnosis = () => {
    setIsAnalyzingDiag(true);
    setTimeout(() => {
      setIsAnalyzingDiag(false);
      const found = INITIAL_DIAGNOSTICS_CATALOG.find(d => 
        d.deviceType === selectedDeviceType && 
        d.symptom.toLowerCase().includes(symptomText.toLowerCase().slice(0, 5))
      ) || {
        id: 'diag-custom-' + Date.now(),
        deviceType: selectedDeviceType,
        brand: 'Apple',
        model: selectedDeviceType === 'laptop' ? 'MacBook Pro 16" M3' : 'iPhone 15 Pro Max',
        symptom: symptomText,
        aiDiagnosis: 'Аппаратный анализ симптомов через @google/genai (Gemini 2.5 Flash): Требуется замена поврежденного модуля и проверка контура питания по регламенту СЦ "Педант".',
        confidence: 94,
        estimatedCost: selectedDeviceType === 'laptop' ? 14500 : 16200,
        estimatedTimeMinutes: 50,
        requiredParts: ['Модуль Original ' + (selectedDeviceType === 'laptop' ? 'MacBook Pro' : 'iPhone 15 Pro'), 'Влагозащитный контур BP-15'],
        severity: 'high'
      };
      setDiagResult(found);
    }, 800);
  };

  const handleSendAssistant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantInput.trim()) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user' as const,
      text: assistantInput,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };

    setAssistantMessages(prev => [...prev, userMsg]);
    setAssistantInput('');
    setIsAssistantLoading(true);

    setTimeout(() => {
      setIsAssistantLoading(false);
      const reply = {
        id: (Date.now() + 1).toString(),
        sender: 'ai' as const,
        text: `Инженерный совет по запросу «${userMsg.text}»:\n1. Проверьте отсутствие КЗ на шине PP_VDD_MAIN / CD3217.\n2. В регламенте «Педант-Контроль»: обязательно используйте нижний подогрев 120°C и бескислотный флюс.\n3. Проверьте совместимость оригинальных запчастей со склада (SKU: APL-IP15P-OLED-ORG).`,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };
      setAssistantMessages(prev => [...prev, reply]);
    }, 1000);
  };

  const filteredTickets = tickets.filter(t => {
    const matchesStatus = ticketFilter === 'all' || t.status === ticketFilter;
    const matchesSearch = t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.device.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Module Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Рабочий стенд 4 в 1</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Прототип AI SOFT PEDANT SERVICE
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Проверьте работу всех 4 вкладок сервиса: Диагностика, Педант-Контроль QA, CRM/Склад и AI-Ассистент инженера.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'diag', label: '1. AI-Диагност' },
              { id: 'qa', label: '2. Педант-Контроль QA' },
              { id: 'crm', label: '3. CRM и Склад' },
              { id: 'assistant', label: '4. AI-Ассистент' }
            ].map(mod => (
              <button
                key={mod.id}
                onClick={() => setActiveModule(mod.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeModule === mod.id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {mod.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MODULE 1: AI DIAGNOSTICS & CALCULATOR */}
      {activeModule === 'diag' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input column */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>AI-Калькулятор неисправностей</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Тип устройства:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'smartphone', label: 'Смартфон', icon: <Smartphone className="w-4 h-4" /> },
                    { id: 'laptop', label: 'Ноутбук', icon: <Laptop className="w-4 h-4" /> },
                    { id: 'tablet', label: 'Планшет', icon: <Tablet className="w-4 h-4" /> },
                    { id: 'smartwatch', label: 'Часы', icon: <Watch className="w-4 h-4" /> }
                  ].map(dev => (
                    <button
                      key={dev.id}
                      type="button"
                      onClick={() => setSelectedDeviceType(dev.id as any)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        selectedDeviceType === dev.id
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {dev.icon}
                      <span className="mt-1">{dev.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="diag-symptom-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Симптомы поломки:
                </label>
                <textarea
                  id="diag-symptom-input"
                  rows={3}
                  value={symptomText}
                  onChange={(e) => setSymptomText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                  placeholder="Опишите симптом (например: разбит экран, попала вода, быстро разряжается)..."
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Быстрый выбор симптома:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Разбит дисплей, нет изображения',
                    'Быстро садится аккумулятор',
                    'Залит водой, не включается',
                    'Не работает Face ID и датчик приближения'
                  ].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSymptomText(s)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunAiDiagnosis}
                disabled={isAnalyzingDiag}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold text-sm shadow-md shadow-indigo-500/25 transition-all inline-flex items-center justify-center space-x-2"
              >
                {isAnalyzingDiag ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gemini AI анализирует схемы...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Рассчитать стоимость и запчасти (AI)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Diagnostic Result column */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                  Акт предварительной оценки
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {diagResult?.brand} {diagResult?.model}
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                AI Уверенность: {diagResult?.confidence}%
              </span>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Заключение ИИ-Диагноста:
                </div>
                <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                  {diagResult?.aiDiagnosis}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    Итоговая стоимость
                  </div>
                  <div className="text-2xl font-black text-emerald-900 font-mono mt-1">
                    {diagResult?.estimatedCost.toLocaleString('ru-RU')} ₽
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                  <div className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                    Регламентное время
                  </div>
                  <div className="text-2xl font-black text-blue-900 font-mono mt-1">
                    ~{diagResult?.estimatedTimeMinutes} мин
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Необходимые оригинальные запчасти (Склад СЦ «Педант»):
                </div>
                <ul className="space-y-2">
                  {diagResult?.requiredParts.map((part, idx) => (
                    <li key={idx} className="p-2.5 rounded-lg bg-slate-100 text-xs font-mono text-slate-800 flex items-center justify-between">
                      <span>{part}</span>
                      <span className="text-emerald-700 font-bold">В наличии</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: PEDANT-QA CHECKLIST */}
      {activeModule === 'qa' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-mono font-bold text-emerald-600 uppercase">
                Регламент контроля качества
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">
                «Педант-Контроль» — 10 обязательных пунктов QA SLA
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Инженер обязан проверить каждый пункт перед выдачей устройства клиенту.
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-xs text-slate-500 font-medium">Индекс Педанта</div>
                <div className="text-2xl font-black text-slate-900 font-mono">
                  {calculatePedantScore()} / 100
                </div>
              </div>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-lg shadow-sm ${
                calculatePedantScore() === 100
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-500 text-white'
              }`}>
                {calculatePedantScore()}%
              </div>
            </div>
          </div>

          {/* Critical warning banner if critical test failed */}
          {isCriticalFailed && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-center space-x-3">
              <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
              <div>
                <div className="text-sm font-bold">
                  ВЫДАЧА УСТРОЙСТВА КЛИЕНТУ ЗАПРЕЩЕНА (0% ТОЛЕРАНТНОСТИ К БРАКУ)
                </div>
                <div className="text-xs text-rose-700 mt-0.5">
                  Один или несколько КРИТИЧЕСКИХ пунктов регламента «Педант-Контроль» не пройдены. Требуется повторная регулировка.
                </div>
              </div>
            </div>
          )}

          {/* QA Checklist Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {qaItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleToggleQaItem(item.id)}
                className={`p-4 rounded-xl border text-left transition-all flex items-start justify-between ${
                  item.passed
                    ? 'bg-emerald-50/40 border-emerald-200 text-slate-900'
                    : item.critical
                    ? 'bg-rose-50/50 border-rose-200 text-slate-900 ring-1 ring-rose-500/20'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <span className="shrink-0 mt-0.5">
                    {item.passed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
                    )}
                  </span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {item.category}
                      </span>
                      {item.critical && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700">
                          КРИТИЧНО
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-semibold mt-1">
                      {item.label}
                    </div>
                    {item.notes && (
                      <div className="text-xs text-rose-700 mt-1 font-medium">
                        Примечание: {item.notes}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 3: CRM TICKETS & INVENTORY */}
      {activeModule === 'crm' && (
        <div className="space-y-6">
          {/* CRM TICKETS TABLE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  CRM Заказы на ремонт
                </h3>
                <p className="text-xs text-slate-500">Управление статусами приемки и выдачи</p>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Поиск по номеру заказа, клиенту..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <select
                  value={ticketFilter}
                  onChange={(e) => setTicketFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                >
                  <option value="all">Все статусы</option>
                  <option value="new">Новый</option>
                  <option value="diagnosing">Диагностика</option>
                  <option value="in_progress">В работе</option>
                  <option value="qa_check">QA Проверка</option>
                  <option value="ready">Готов к выдаче</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-3">Номер / Клиент</th>
                    <th className="py-3 px-3">Устройство / Симптом</th>
                    <th className="py-3 px-3">Инженер</th>
                    <th className="py-3 px-3">Статус</th>
                    <th className="py-3 px-3 text-right">Стоимость</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {filteredTickets.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-indigo-600">{t.ticketNumber}</div>
                        <div className="text-xs text-slate-900 font-semibold mt-0.5">{t.clientName}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{t.device}</div>
                        <div className="text-xs text-slate-500">{t.symptom}</div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 font-medium">
                        {t.technician}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-block ${
                          t.status === 'ready'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : t.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : t.status === 'qa_check'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {t.status === 'new' && 'Новый'}
                          {t.status === 'diagnosing' && 'Диагностика'}
                          {t.status === 'in_progress' && 'В работе'}
                          {t.status === 'qa_check' && 'Педант QA'}
                          {t.status === 'ready' && 'Готов к выдаче'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {t.estimatedCost.toLocaleString('ru-RU')} ₽
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* WAREHOUSE PARTS INVENTORY */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Склад оригинальных запчастей (Контроль остатков)
              </h3>
              <p className="text-xs text-slate-500">Автоматическая подсветка дефицита SKU ниже минимального порога</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {parts.map(p => {
                const isLow = p.stockCount <= p.minThreshold;
                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isLow
                        ? 'bg-amber-50/60 border-amber-300 ring-1 ring-amber-500/20'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {p.sku}
                      </span>
                      {isLow ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900 uppercase">
                          Дефицит
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                          В норме
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-1">
                      {p.name}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-500 font-medium">
                        Остаток: <strong className="text-slate-900">{p.stockCount} шт.</strong>
                      </span>
                      <span className="text-sm font-mono font-black text-indigo-600">
                        {p.price.toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 4: AI ENGINEER ASSISTANT FAQ & CHAT */}
      {activeModule === 'assistant' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <span>База знаний инженера (Частые вопросы)</span>
            </h3>
            <div className="space-y-3">
              {INITIAL_ASSISTANT_FAQ.map((faq, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="text-xs font-bold text-slate-900">
                    {faq.question}
                  </div>
                  <div className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                    {faq.answer}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col h-[520px]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    AI-Ассистент Инженера (Gemini 2.5 Flash)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Онлайн консультации по схемотехнике, резисторам и BGA-пайке
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                ● Онлайн
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 py-4">
              {assistantMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-bold text-slate-600">
                      {msg.sender === 'user' ? 'Вы (Инженер)' : 'AI-Ассистент'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[85%] p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-none'
                        : 'bg-slate-100 text-slate-900 rounded-tl-none border border-slate-200/80'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAssistantLoading && (
                <div className="flex items-center space-x-2 text-xs text-indigo-600 font-semibold p-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Gemini ищет линии питания на схеме...</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSendAssistant} className="pt-3 border-t border-slate-100 flex items-center space-x-2">
              <input
                type="text"
                placeholder="Спросить про номинал резистора, потребление, линию I2C..."
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
              <button
                type="submit"
                disabled={!assistantInput.trim() || isAssistantLoading}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-300 text-white font-semibold text-xs transition-all inline-flex items-center space-x-1.5"
              >
                <span>Спросить</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
