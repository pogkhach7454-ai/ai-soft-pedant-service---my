export type TabType = 'voice_chat' | 'diag' | 'qa' | 'crm' | 'assistant' | 'dialogue' | 'plan' | 'builder' | 'demo' | 'prompts';

export interface DialogueMessage {
  id: string;
  sender: 'customer' | 'receptionist' | 'ai_consultant' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  sentiment?: 'neutral' | 'stressed' | 'happy' | 'urgent';
  isAudioTranscript?: boolean;
}

export interface AudioRecordingScenario {
  id: string;
  title: string;
  clientName: string;
  device: string;
  audioDuration: string;
  transcript: DialogueMessage[];
  aiSummary: {
    problem: string;
    urgentFlags: string[];
    recommendedParts: string[];
    estimatedPrice: number;
    timeMinutes: number;
    pedantSlaNote: string;
  };
}

export interface PlanStep {
  id: number;
  title: string;
  subtitle: string;
  category: 'concept' | 'architecture' | 'modules' | 'prompts' | 'ui' | 'data' | 'roadmap';
  iconName: string;
  summary: string;
  detailedContent: string;
  aiStudioRelevance: string;
  checklist: {
    id: string;
    label: string;
    completed: boolean;
    recommended: boolean;
  }[];
  examplePrompt?: {
    title: string;
    promptText: string;
    description: string;
  };
  outputSectionName: string;
}

export interface TzConfig {
  projectName: string;
  projectVersion: string;
  targetAudience: string[];
  architecture: 'client-spa' | 'fullstack-express' | 'pwa-offline';
  selectedModules: string[];
  detailLevel: 'standard' | 'pedantic' | 'executive';
  includeSecuritySection: boolean;
  includeTestingSla: boolean;
  aiModel: 'gemini-2.5-flash' | 'gemini-2.5-pro' | 'gemini-2.0-flash';
  customNotes: string;
}

export interface TzDocument {
  title: string;
  subtitle: string;
  generatedDate: string;
  version: string;
  sections: {
    id: string;
    title: string;
    content: string;
  }[];
  masterPromptForAiStudio: string;
}

export interface DiagnosticItem {
  id: string;
  deviceType: 'smartphone' | 'laptop' | 'tablet' | 'smartwatch';
  brand: string;
  model: string;
  symptom: string;
  aiDiagnosis: string;
  confidence: number;
  estimatedCost: number;
  estimatedTimeMinutes: number;
  requiredParts: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface RepairTicket {
  id: string;
  ticketNumber: string;
  clientName: string;
  device: string;
  symptom: string;
  status: 'new' | 'diagnosing' | 'in_progress' | 'qa_check' | 'ready';
  technician: string;
  estimatedCost: number;
  createdAt: string;
  pedantScore?: number;
}

export interface PartItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stockCount: number;
  minThreshold: number;
  compatibleModels: string[];
}

export interface QaChecklistItem {
  id: string;
  category: string;
  label: string;
  passed: boolean;
  notes?: string;
  critical: boolean;
}

export interface PromptTemplateItem {
  id: string;
  title: string;
  category: 'initial-app' | 'ai-feature' | 'ui-styling' | 'qa-module' | 'refactoring';
  tags: string[];
  prompt: string;
  description: string;
  useCase: string;
}

export interface AiBotProfile {
  id: string;
  name: string;
  role: string;
  description: string;
  elevenLabsVoiceId: string;
  elevenLabsVoiceName: string;
  systemPrompt: string;
  avatar: string;
  category: string;
  gender: 'female' | 'male';
}

export interface ApiKeysConfig {
  elevenLabsApiKey: string;
  geminiApiKey: string;
  openAiApiKey?: string;
  anthropicApiKey?: string;
  deepseekApiKey?: string;
  groqApiKey?: string;
  mistralApiKey?: string;
  yandexApiKey?: string;
  playhtApiKey?: string;
  customLlmUrl?: string;
  customLlmModel?: string;
  llmProvider?: 'gemini' | 'openai' | 'anthropic' | 'deepseek' | 'groq' | 'mistral' | 'custom';
  ttsProvider?: 'elevenlabs' | 'openai' | 'browser' | 'yandex' | 'silero' | 'playht' | 'custom_tts';
  useCustomVoiceId?: boolean;
  customVoiceId?: string;
  customVoiceName?: string;
  selectedBotId: string;
  voiceAutoPlay: boolean;
  speechRate: number;
  keysConfigured: boolean;
}

export interface VoiceChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  audioUrl?: string;
  isPlaying?: boolean;
  botId?: string;
}
