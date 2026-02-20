import { Campaign, CampaignMedia } from '../types';

export const storageService = {
  getAllCampaigns: (): Campaign[] => {
    const saved = localStorage.getItem('pipo_campaigns');
    return saved ? JSON.parse(saved) : [];
  },

  saveCampaign: async (campaign: Campaign): Promise<void> => {
    const campaigns = storageService.getAllCampaigns();
    const index = campaigns.findIndex(c => c.id === campaign.id);
    if (index >= 0) {
      campaigns[index] = campaign;
    } else {
      campaigns.push(campaign);
    }
    localStorage.setItem('pipo_campaigns', JSON.stringify(campaigns));
  },

  deleteCampaign: async (id: string): Promise<void> => {
    const campaigns = storageService.getAllCampaigns();
    const filtered = campaigns.filter(c => c.id !== id);
    localStorage.setItem('pipo_campaigns', JSON.stringify(filtered));
    localStorage.removeItem(`pipo_media_${id}`);
  },

  getMedia: async (id: string): Promise<CampaignMedia | null> => {
    const saved = localStorage.getItem(`pipo_media_${id}`);
    return saved ? JSON.parse(saved) : null;
  },

  saveMedia: async (id: string, media: CampaignMedia): Promise<void> => {
    localStorage.setItem(`pipo_media_${id}`, JSON.stringify(media));
  },

  getKnowledge: (): any[] => {
    const saved = localStorage.getItem('pipo_knowledge');
    return saved ? JSON.parse(saved) : [];
  },

  saveKnowledge: (item: { id: string, name: string, type: string, date: string, content?: string }): void => {
    const knowledge = storageService.getKnowledge();
    knowledge.push(item);
    localStorage.setItem('pipo_knowledge', JSON.stringify(knowledge));
  },

  deleteKnowledge: (id: string): void => {
    const knowledge = storageService.getKnowledge();
    const filtered = knowledge.filter(k => k.id !== id);
    localStorage.setItem('pipo_knowledge', JSON.stringify(filtered));
  }
};
