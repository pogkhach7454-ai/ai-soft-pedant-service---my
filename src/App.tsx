import React, { useState, useEffect } from 'react';
import { TabType, TzConfig, PlanStep, RepairTicket, PartItem } from './types';
import { PedantStorage } from './utils/storage';
import { generateMasterPrompt } from './utils/tzGenerator';
import { Navbar } from './components/Navbar';
import { CustomerDialogueView } from './components/CustomerDialogueView';
import { PlanView } from './components/PlanView';
import { BuilderView } from './components/BuilderView';
import { PedantDemoView } from './components/PedantDemoView';
import { PromptsView } from './components/PromptsView';

// New Operational Modules
import { AiDiagnosticsView } from './components/modules/AiDiagnosticsView';
import { PedantQaView } from './components/modules/PedantQaView';
import { CrmInventoryView } from './components/modules/CrmInventoryView';
import { AiAssistantView } from './components/modules/AiAssistantView';
import { VoiceChatView } from './components/VoiceChatView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('voice_chat');
  const [copiedMaster, setCopiedMaster] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // LocalStorage persistance states
  const [planSteps, setPlanSteps] = useState<PlanStep[]>([]);
  const [tzConfig, setTzConfig] = useState<TzConfig>(PedantStorage.getTzConfig());
  const [inventory, setInventory] = useState<PartItem[]>([]);

  useEffect(() => {
    setPlanSteps(PedantStorage.getPlanSteps());
    setTzConfig(PedantStorage.getTzConfig());
    setInventory(PedantStorage.getInventory());
  }, []);

  const handleToggleChecklist = (stepId: number, checkId: string) => {
    setPlanSteps((prev) => {
      const updated = prev.map((step) => {
        if (step.id !== stepId) return step;
        return {
          ...step,
          checklist: step.checklist.map((item) =>
            item.id === checkId ? { ...item, completed: !item.completed } : item
          )
        };
      });
      PedantStorage.savePlanSteps(updated);
      return updated;
    });
  };

  const handleTzConfigChange = (newConfig: TzConfig) => {
    setTzConfig(newConfig);
    PedantStorage.saveTzConfig(newConfig);
  };

  const handleCopyMasterPrompt = () => {
    const promptText = generateMasterPrompt(tzConfig);
    navigator.clipboard.writeText(promptText);
    setCopiedMaster(true);
    setTimeout(() => setCopiedMaster(false), 2500);
  };

  const handleAddTicket = (ticket: Omit<RepairTicket, 'id' | 'createdAt'>) => {
    const currentTickets = PedantStorage.getTickets();
    const newTicket: RepairTicket = {
      ...ticket,
      id: `tick-${Date.now()}`,
      createdAt: new Date().toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    PedantStorage.saveTickets([newTicket, ...currentTickets]);
    setToastMessage(`Новый тикет ${ticket.ticketNumber} добавлен в CRM!`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleResetDemoData = () => {
    PedantStorage.resetAllToDemo();
    setPlanSteps(PedantStorage.getPlanSteps());
    setTzConfig(PedantStorage.getTzConfig());
    setInventory(PedantStorage.getInventory());
    setToastMessage('Демо-данные СЦ «Педант» успешно восстановлены в LocalStorage!');
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onCopyMasterPrompt={handleCopyMasterPrompt}
        copiedMaster={copiedMaster}
        projectName={tzConfig.projectName}
        projectVersion={tzConfig.projectVersion}
        onResetDemoData={handleResetDemoData}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-28 right-4 z-50 bg-slate-900 text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-xl shadow-2xl text-xs sm:text-sm font-semibold animate-fade-in flex items-center space-x-2">
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'voice_chat' && <VoiceChatView />}

        {activeTab === 'diag' && (
          <AiDiagnosticsView
            inventory={inventory}
            onTicketCreated={() => setInventory(PedantStorage.getInventory())}
            onNavigateToCrm={() => setActiveTab('crm')}
          />
        )}

        {activeTab === 'qa' && <PedantQaView />}

        {activeTab === 'crm' && <CrmInventoryView />}

        {activeTab === 'assistant' && <AiAssistantView />}

        {activeTab === 'dialogue' && (
          <CustomerDialogueView onAddTicket={handleAddTicket} />
        )}

        {activeTab === 'plan' && (
          <PlanView
            steps={planSteps}
            onToggleChecklist={handleToggleChecklist}
          />
        )}

        {activeTab === 'builder' && (
          <BuilderView
            config={tzConfig}
            onChangeConfig={handleTzConfigChange}
            onCopyMasterPrompt={handleCopyMasterPrompt}
            copiedMaster={copiedMaster}
          />
        )}

        {activeTab === 'demo' && (
          <PedantDemoView onAddTicket={handleAddTicket} />
        )}

        {activeTab === 'prompts' && <PromptsView />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <strong className="text-slate-800">AI Сервис обслуживание и ремонта 2.5</strong> — Экосистема СЦ «Педант»: ИИ-Диагностика, SLA QA, Канбан CRM и База знаний
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('diag')}
              className="text-indigo-600 hover:underline font-semibold"
            >
              AI-Диагностика
            </button>
            <button
              onClick={() => setActiveTab('qa')}
              className="text-emerald-600 hover:underline font-semibold"
            >
              Педант-Контроль QA
            </button>
            <button
              onClick={() => setActiveTab('crm')}
              className="text-blue-600 hover:underline font-semibold"
            >
              Канбан и Склад
            </button>
            <button
              onClick={() => setActiveTab('assistant')}
              className="text-purple-600 hover:underline font-semibold"
            >
              AI-Ассистент
            </button>
            <button
              onClick={() => setActiveTab('dialogue')}
              className="text-rose-600 hover:underline font-semibold"
            >
              Аудио-Приемка
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
