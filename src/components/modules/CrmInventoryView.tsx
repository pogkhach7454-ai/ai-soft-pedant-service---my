import React, { useState, useEffect } from 'react';
import { RepairTicket, PartItem } from '../../types';
import { PedantStorage } from '../../utils/storage';
import { Layers, PackageCheck, TriangleAlert as AlertTriangle, CirclePlus as PlusCircle, Search, ListFilter as Filter, ArrowRight, ArrowLeft, CircleCheck as CheckCircle2, Clock, DollarSign, User, Wrench, X } from 'lucide-react';

export const CrmInventoryView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'kanban' | 'inventory'>('kanban');
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [inventory, setInventory] = useState<PartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // New Ticket Modal State
  const [showTicketModal, setShowTicketModal] = useState<boolean>(false);
  const [newClientName, setNewClientName] = useState<string>('Иван Сергеев');
  const [newDevice, setNewDevice] = useState<string>('Apple iPhone 15 Pro (256GB)');
  const [newSymptom, setNewSymptom] = useState<string>('Замена аккумулятора Original');
  const [newCost, setNewCost] = useState<number>(5400);

  // New Part Modal State
  const [showPartModal, setShowPartModal] = useState<boolean>(false);
  const [newSku, setNewSku] = useState<string>('APL-IP16P-OLED-ORG');
  const [newPartName, setNewPartName] = useState<string>('Дисплейный модуль OLED Original iPhone 16 Pro');
  const [newCategory, setNewCategory] = useState<string>('Дисплеи / Матрицы');
  const [newPrice, setNewPrice] = useState<number>(18900);
  const [newStock, setNewStock] = useState<number>(4);
  const [newMinThreshold, setNewMinThreshold] = useState<number>(5);

  useEffect(() => {
    setTickets(PedantStorage.getTickets());
    setInventory(PedantStorage.getInventory());
  }, []);

  const saveTicketsState = (updated: RepairTicket[]) => {
    setTickets(updated);
    PedantStorage.saveTickets(updated);
  };

  const saveInventoryState = (updated: PartItem[]) => {
    setInventory(updated);
    PedantStorage.saveInventory(updated);
  };

  // Kanban status steps
  const KANBAN_COLUMNS: { id: RepairTicket['status']; title: string; color: string }[] = [
    { id: 'new', title: '1. Новые заявки', color: 'border-blue-500 bg-blue-50/50' },
    { id: 'diagnosing', title: '2. В диагностике', color: 'border-amber-500 bg-amber-50/50' },
    { id: 'in_progress', title: '3. В ремонте (Пайка / Сборка)', color: 'border-indigo-500 bg-indigo-50/50' },
    { id: 'qa_check', title: '4. Педант-Контроль QA SLA', color: 'border-purple-500 bg-purple-50/50' },
    { id: 'ready', title: '5. Готово к выдаче', color: 'border-emerald-500 bg-emerald-50/50' }
  ];

  const moveTicketStatus = (ticketId: string, direction: 'next' | 'prev') => {
    const order: RepairTicket['status'][] = ['new', 'diagnosing', 'in_progress', 'qa_check', 'ready'];
    const updated = tickets.map((t) => {
      if (t.id !== ticketId) return t;
      const idx = order.indexOf(t.status);
      let nextIdx = direction === 'next' ? idx + 1 : idx - 1;
      nextIdx = Math.max(0, Math.min(order.length - 1, nextIdx));
      return { ...t, status: order[nextIdx] };
    });
    saveTicketsState(updated);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = tickets.length + 4091;
    const newTicket: RepairTicket = {
      id: `tick-${Date.now()}`,
      ticketNumber: `PED-${nextNum}`,
      clientName: newClientName,
      device: newDevice,
      symptom: newSymptom,
      status: 'new',
      technician: 'Илья Макаров (Мастер-Педант 1 кат.)',
      estimatedCost: Number(newCost) || 0,
      createdAt: new Date().toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    saveTicketsState([newTicket, ...tickets]);
    setShowTicketModal(false);
  };

  const handleCreatePart = (e: React.FormEvent) => {
    e.preventDefault();
    const newPart: PartItem = {
      id: `part-${Date.now()}`,
      sku: newSku.toUpperCase(),
      name: newPartName,
      category: newCategory,
      price: Number(newPrice) || 0,
      stockCount: Number(newStock) || 0,
      minThreshold: Number(newMinThreshold) || 3,
      compatibleModels: ['Универсально / Apple / Samsung']
    };

    saveInventoryState([...inventory, newPart]);
    setShowPartModal(false);
  };

  const changeStock = (partId: string, delta: number) => {
    const updated = inventory.map((p) => {
      if (p.id !== partId) return p;
      return { ...p, stockCount: Math.max(0, p.stockCount + delta) };
    });
    saveInventoryState(updated);
  };

  const lowStockCount = inventory.filter((p) => p.stockCount <= p.minThreshold).length;

  const filteredInventory = inventory.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || p.category.includes(categoryFilter);
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Layers className="w-3.5 h-3.5" />
              <span>ERP & Канбан • Управление СЦ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              CRM Тикетов и Склад запчастей
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Канбан-таблица ремонтов с перемещением по стадиям, учет оригинальных деталей и подсвечивание критически низкого остатка.
            </p>
          </div>

          {/* Sub-tab Switcher */}
          <div className="flex bg-slate-800 p-1.5 rounded-xl border border-slate-700">
            <button
              onClick={() => setActiveSubTab('kanban')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 ${
                activeSubTab === 'kanban'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Канбан-доска ({tickets.length})</span>
            </button>
            <button
              onClick={() => setActiveSubTab('inventory')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 ${
                activeSubTab === 'inventory'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              <span>Склад запчастей</span>
              {lowStockCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-rose-600 text-white rounded-full">
                  {lowStockCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {activeSubTab === 'kanban' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h2 className="text-lg font-bold text-slate-900">Канбан-таблица ремонтов</h2>
              <span className="text-xs text-slate-500">
                Педантичный контроль стадий (5 колонок)
              </span>
            </div>
            <button
              onClick={() => setShowTicketModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-all active:scale-98"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Новый тикет ремонта</span>
            </button>
          </div>

          {/* Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {KANBAN_COLUMNS.map((col) => {
              const colTickets = tickets.filter((t) => t.status === col.id);
              return (
                <div
                  key={col.id}
                  className={`rounded-2xl border bg-white shadow-sm flex flex-col h-full ${col.color}`}
                >
                  <div className="p-4 border-b border-slate-200 flex items-center justify-between font-bold text-xs uppercase tracking-wider text-slate-800">
                    <span>{col.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[11px]">
                      {colTickets.length}
                    </span>
                  </div>

                  <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[640px]">
                    {colTickets.length === 0 ? (
                      <div className="text-center py-8 text-xs text-slate-400 italic">
                        Нет заявок
                      </div>
                    ) : (
                      colTickets.map((ticket) => (
                        <div
                          key={ticket.id}
                          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-indigo-300 transition-all space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {ticket.ticketNumber}
                            </span>
                            <span className="text-xs font-extrabold text-slate-900">
                              {ticket.estimatedCost.toLocaleString('ru-RU')} ₽
                            </span>
                          </div>

                          <div>
                            <div className="text-xs font-bold text-slate-900 line-clamp-1">
                              {ticket.device}
                            </div>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                              {ticket.symptom}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="flex items-center space-x-1">
                              <User className="w-3 h-3" />
                              <span className="truncate max-w-[110px]">{ticket.clientName}</span>
                            </span>
                            {ticket.pedantScore !== undefined && (
                              <span className="font-bold text-emerald-600">
                                QA: {ticket.pedantScore}
                              </span>
                            )}
                          </div>

                          {/* Move status buttons */}
                          <div className="flex items-center justify-between pt-1">
                            <button
                              onClick={() => moveTicketStatus(ticket.id, 'prev')}
                              disabled={col.id === 'new'}
                              className="px-2 py-1 text-[11px] font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 transition-colors"
                              title="Вернуть на шаг назад"
                            >
                              ← Назад
                            </button>
                            <button
                              onClick={() => moveTicketStatus(ticket.id, 'next')}
                              disabled={col.id === 'ready'}
                              className="px-2.5 py-1 text-[11px] font-bold rounded bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-30 transition-all shadow-sm"
                              title="Перевести на следующий шаг"
                            >
                              Вперед →
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WAREHOUSE INVENTORY VIEW */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-6">
          {/* Low Stock Warning Alert */}
          {lowStockCount > 0 && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base uppercase tracking-tight">
                    ВНИМАНИЕ: Подсвечивание низкого остатка запчастей!
                  </h3>
                  <p className="text-xs text-amber-900 mt-1">
                    Обнаружено позиций на складе с остатком ниже минимального порога: <strong>{lowStockCount} шт.</strong> Требуется срочный заказ у официального поставщика.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCategoryFilter('all')}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0"
              >
                Показать все позиции
              </button>
            </div>
          )}

          {/* Filter & Add button bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по SKU или названию..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full sm:w-48 px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">Все категории</option>
                <option value="Диспл">Дисплеи / Матрицы</option>
                <option value="Аккум">Аккумуляторы / АКБ</option>
                <option value="Микросх">Микросхемы / Питание</option>
                <option value="Расходн">Расходные материалы</option>
              </select>
            </div>

            <button
              onClick={() => setShowPartModal(true)}
              className="w-full md:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow transition-all active:scale-98"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>Добавить запчасть на склад</span>
            </button>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                    <th className="py-3.5 px-4">SKU / Артикул</th>
                    <th className="py-3.5 px-4">Наименование запчасти</th>
                    <th className="py-3.5 px-4">Категория</th>
                    <th className="py-3.5 px-4">Цена</th>
                    <th className="py-3.5 px-4">Остаток на складе</th>
                    <th className="py-3.5 px-4 text-right">Управление</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {filteredInventory.map((part) => {
                    const isLowStock = part.stockCount <= part.minThreshold;
                    return (
                      <tr
                        key={part.id}
                        className={`transition-colors ${
                          isLowStock ? 'bg-amber-50/70 hover:bg-amber-100/70' : 'hover:bg-slate-50/50'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          {part.sku}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          <div className="flex items-center space-x-2">
                            <span>{part.name}</span>
                            {isLowStock && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-600 text-white shadow-sm">
                                Низкий остаток!
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{part.category}</td>
                        <td className="py-3.5 px-4 font-extrabold text-slate-900">
                          {part.price.toLocaleString('ru-RU')} ₽
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-2">
                            <span
                              className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                                isLowStock
                                  ? 'bg-amber-200 text-amber-900 border border-amber-400'
                                  : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              }`}
                            >
                              {part.stockCount} шт.
                            </span>
                            <span className="text-xs text-slate-400">
                              (мин. {part.minThreshold})
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center space-x-1">
                            <button
                              onClick={() => changeStock(part.id, -1)}
                              disabled={part.stockCount === 0}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold disabled:opacity-30 flex items-center justify-center"
                              title="Списать 1 шт."
                            >
                              -
                            </button>
                            <button
                              onClick={() => changeStock(part.id, 1)}
                              className="w-7 h-7 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center"
                              title="Оприходовать 1 шт."
                            >
                              +
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* New Ticket Modal */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Создание тикета ремонта</h3>
              <button
                onClick={() => setShowTicketModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ФИО Клиента</label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Устройство</label>
                <input
                  type="text"
                  required
                  value={newDevice}
                  onChange={(e) => setNewDevice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Симптом / Заявка</label>
                <input
                  type="text"
                  required
                  value={newSymptom}
                  onChange={(e) => setNewSymptom(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Оценка стоимости (₽)</label>
                <input
                  type="number"
                  required
                  value={newCost}
                  onChange={(e) => setNewCost(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                >
                  Создать тикет
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Part Modal */}
      {showPartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Новая позиция на складе</h3>
              <button
                onClick={() => setShowPartModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePart} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Артикул / SKU</label>
                  <input
                    type="text"
                    required
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 uppercase font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Категория</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Дисплеи / Матрицы">Дисплеи / Матрицы</option>
                    <option value="Аккумуляторы / АКБ">Аккумуляторы / АКБ</option>
                    <option value="Микросхемы / Питание">Микросхемы / Питание</option>
                    <option value="Расходные материалы / Скотчи">Расходные материалы</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Наименование детали</label>
                <input
                  type="text"
                  required
                  value={newPartName}
                  onChange={(e) => setNewPartName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Цена (₽)</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Остаток</label>
                  <input
                    type="number"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Мин. порог</label>
                  <input
                    type="number"
                    required
                    value={newMinThreshold}
                    onChange={(e) => setNewMinThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPartModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                >
                  Оприходовать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
