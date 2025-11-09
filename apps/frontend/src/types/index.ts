export enum UserRole {
  ADMIN = 'ADMIN',
  FOUNDER = 'FOUNDER',
  INVESTOR = 'INVESTOR',
}

export enum StartupStage {
  IDEA = 'IDEA',
  MVP = 'MVP',
  REVENUE = 'REVENUE',
  GROWTH = 'GROWTH',
}

export enum ConversationMode {
  INVESTOR = 'INVESTOR',
  FOUNDER = 'FOUNDER',
}

export enum MessageSender {
  USER = 'USER',
  ASSISTANT = 'ASSISTANT',
  SYSTEM = 'SYSTEM',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Startup {
  id: string;
  founderId: string;
  companyName: string;
  industry: string;
  stage: StartupStage;
  askingAmount: number;
  askingEquity: number;
  tractionText: string;
  metrics: any;
  geography?: string;
  problemStatement?: string;
  marketSize?: any;
  competitiveAdvantage?: string;
  whyNow?: string;
  riskFactors?: any;
  founder: {
    id: string;
    name: string;
    email: string;
  };
  evaluations?: Evaluation[];
}

export interface Investor {
  id: string;
  userId: string;
  firm: string;
  minCheck: number;
  maxCheck: number;
  industries: string[];
  stagePreferences: StartupStage[];
  portfolio: string[];
  avoidingFactors: string[];
  geography?: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Conversation {
  id: string;
  userId: string;
  mode: ConversationMode;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  metadata: any;
  timestamp: string;
}

export interface Evaluation {
  id: string;
  startupId: string;
  evaluatorId: string;
  tractionScore: number;
  stageFitScore: number;
  clarityScore: number;
  riskScore: number;
  totalScore: number;
  computedAt: string;
}
