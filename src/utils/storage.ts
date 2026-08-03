import {
  RepairTicket,
  PartItem,
  QaChecklistItem,
  DiagnosticItem,
  PlanStep,
  TzConfig,
  ApiKeysConfig
} from '../types';
import {
  INITIAL_REPAIR_TICKETS,
  INITIAL_PARTS_INVENTORY,
  INITIAL_QA_CHECKLIST,
  INITIAL_DIAGNOSTICS_CATALOG
} from '../data/demoData';
import { INITIAL_PLAN_STEPS } from '../data/planSteps';
import { supabase } from './supabaseClient';

const STORAGE_KEYS = {
  TICKETS: 'pedant_crm_tickets_v25',
  INVENTORY: 'pedant_parts_inventory_v25',
  QA_CHECKLIST: 'pedant_qa_checklist_v25',
  DIAGNOSTICS: 'pedant_diagnostics_catalog_v25',
  PLAN_STEPS: 'pedant_plan_steps_v25',
  TZ_CONFIG: 'pedant_tz_config_v25',
  API_KEYS_CONFIG: 'pedant_ai_keys_config_v25'
};

export const DEFAULT_API_KEYS_CONFIG: ApiKeysConfig = {
  elevenLabsApiKey: '',
  geminiApiKey: '',
  openAiApiKey: '',
  anthropicApiKey: '',
  deepseekApiKey: '',
  groqApiKey: '',
  mistralApiKey: '',
  yandexApiKey: '',
  playhtApiKey: '',
  customLlmUrl: '',
  customLlmModel: '',
  llmProvider: 'gemini',
  ttsProvider: 'elevenlabs',
  useCustomVoiceId: false,
  customVoiceId: '',
  customVoiceName: '',
  selectedBotId: 'bot-1',
  voiceAutoPlay: true,
  speechRate: 1.0,
  keysConfigured: false
};

export const DEFAULT_TZ_CONFIG: TzConfig = {
  projectName: 'AI SOFT PEDANT SERVICE',
  projectVersion: 'v2.5',
  targetAudience: [
    'Инженеры СЦ "Педант"',
    'Приемщики и консультанты',
    'Руководство сети СЦ',
    'Разработчики AI Studio'
  ],
  architecture: 'client-spa',
  selectedModules: [
    'ai-diagnostics',
    'pedant-qa-checklist',
    'crm-parts-kanban',
    'ai-engineering-assistant'
  ],
  detailLevel: 'pedantic',
  includeSecuritySection: true,
  includeTestingSla: true,
  aiModel: 'gemini-2.5-flash',
  customNotes: 'Педантичный контроль качества на каждом этапе ремонта, интеграция @google/genai и сохранение состояний в LocalStorage.'
};

export class PedantStorage {
  static getTickets(): RepairTicket[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TICKETS);
      return data ? JSON.parse(data) : INITIAL_REPAIR_TICKETS;
    } catch {
      return INITIAL_REPAIR_TICKETS;
    }
  }

  static saveTickets(tickets: RepairTicket[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
    } catch (e) {
      console.error('Failed to save tickets to LocalStorage:', e);
    }
  }

  static getInventory(): PartItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INVENTORY);
      return data ? JSON.parse(data) : INITIAL_PARTS_INVENTORY;
    } catch {
      return INITIAL_PARTS_INVENTORY;
    }
  }

  static saveInventory(inventory: PartItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
    } catch (e) {
      console.error('Failed to save inventory to LocalStorage:', e);
    }
  }

  static getQaChecklist(): QaChecklistItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.QA_CHECKLIST);
      return data ? JSON.parse(data) : INITIAL_QA_CHECKLIST;
    } catch {
      return INITIAL_QA_CHECKLIST;
    }
  }

  static saveQaChecklist(checklist: QaChecklistItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.QA_CHECKLIST, JSON.stringify(checklist));
    } catch (e) {
      console.error('Failed to save QA checklist to LocalStorage:', e);
    }
  }

  static getDiagnostics(): DiagnosticItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DIAGNOSTICS);
      return data ? JSON.parse(data) : INITIAL_DIAGNOSTICS_CATALOG;
    } catch {
      return INITIAL_DIAGNOSTICS_CATALOG;
    }
  }

  static saveDiagnostics(diagnostics: DiagnosticItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DIAGNOSTICS, JSON.stringify(diagnostics));
    } catch (e) {
      console.error('Failed to save diagnostics to LocalStorage:', e);
    }
  }

  static getPlanSteps(): PlanStep[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PLAN_STEPS);
      return data ? JSON.parse(data) : INITIAL_PLAN_STEPS;
    } catch {
      return INITIAL_PLAN_STEPS;
    }
  }

  static savePlanSteps(steps: PlanStep[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAN_STEPS, JSON.stringify(steps));
    } catch (e) {
      console.error('Failed to save plan steps to LocalStorage:', e);
    }
  }

  static getTzConfig(): TzConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TZ_CONFIG);
      return data ? JSON.parse(data) : DEFAULT_TZ_CONFIG;
    } catch {
      return DEFAULT_TZ_CONFIG;
    }
  }

  static saveTzConfig(config: TzConfig): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TZ_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error('Failed to save TZ config to LocalStorage:', e);
    }
  }

  static getApiKeysConfig(): ApiKeysConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.API_KEYS_CONFIG);
      return data ? { ...DEFAULT_API_KEYS_CONFIG, ...JSON.parse(data) } : DEFAULT_API_KEYS_CONFIG;
    } catch {
      return DEFAULT_API_KEYS_CONFIG;
    }
  }

  static async loadApiKeysConfigFromCloud(): Promise<ApiKeysConfig | null> {
    try {
      const { data, error } = await supabase
        .from('app_config')
        .select('config_json')
        .eq('id', 1)
        .maybeSingle();

      if (error) {
        console.error('Supabase load error:', error);
        return null;
      }

      if (data?.config_json) {
        const cloudConfig = { ...DEFAULT_API_KEYS_CONFIG, ...(data.config_json as object) } as ApiKeysConfig;
        localStorage.setItem(STORAGE_KEYS.API_KEYS_CONFIG, JSON.stringify(cloudConfig));
        return cloudConfig;
      }
      return null;
    } catch (e) {
      console.error('Failed to load API keys config from Supabase:', e);
      return null;
    }
  }

  static async saveApiKeysConfigToCloud(config: ApiKeysConfig): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('app_config')
        .upsert({
          id: 1,
          config_json: config,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Supabase save error:', error);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Failed to save API keys config to Supabase:', e);
      return false;
    }
  }

  static saveApiKeysConfig(config: ApiKeysConfig): void {
    try {
      localStorage.setItem(STORAGE_KEYS.API_KEYS_CONFIG, JSON.stringify(config));
      this.saveApiKeysConfigToCloud(config);
    } catch (e) {
      console.error('Failed to save API keys config to LocalStorage:', e);
    }
  }

  static resetAllToDemo(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(INITIAL_REPAIR_TICKETS));
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(INITIAL_PARTS_INVENTORY));
      localStorage.setItem(STORAGE_KEYS.QA_CHECKLIST, JSON.stringify(INITIAL_QA_CHECKLIST));
      localStorage.setItem(STORAGE_KEYS.DIAGNOSTICS, JSON.stringify(INITIAL_DIAGNOSTICS_CATALOG));
      localStorage.setItem(STORAGE_KEYS.PLAN_STEPS, JSON.stringify(INITIAL_PLAN_STEPS));
      localStorage.setItem(STORAGE_KEYS.TZ_CONFIG, JSON.stringify(DEFAULT_TZ_CONFIG));
    } catch (e) {
      console.error('Failed to reset demo data in LocalStorage:', e);
    }
  }
}
