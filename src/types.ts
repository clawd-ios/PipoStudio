
export enum Screen {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  AGENTS = 'AGENTS',
  AGENT_CONFIG = 'AGENT_CONFIG',
  CAMPAIGNS = 'CAMPAIGNS',
  CREATE_CAMPAIGN = 'CREATE_CAMPAIGN',
  GAMMA_CONFIG = 'GAMMA_CONFIG',
  ANALYTICS = 'ANALYTICS',
  LIVE_MONITOR = 'LIVE_MONITOR',
  SETTINGS = 'SETTINGS',
  CAMPAIGN_DETAIL = 'CAMPAIGN_DETAIL'
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: 'active' | 'inactive' | 'paused';
  integration: 'n8n' | 'make' | 'langchain';
  description: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'ended';
  audience: string;
  startDate: string;
  createdAt: string;
  copyText?: string;
  platform?: string;
  hasMedia?: boolean;
}

export interface CampaignMedia {
  id: string; // matches campaignId
  image?: string; // base64
  videoUrl?: string;
  presentationHtml?: string;
  landingHtml?: string;
}
