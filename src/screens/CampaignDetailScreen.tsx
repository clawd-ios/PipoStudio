import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Users, 
  Megaphone, 
  Download, 
  Share2, 
  Trash2, 
  Edit3,
  ExternalLink,
  Type,
  Image as ImageIcon,
  Video,
  Sparkles,
  Layout
} from 'lucide-react';
import { Campaign, CampaignMedia } from '../types';
import { storageService } from '../services/storageService';

interface CampaignDetailProps {
  campaignId: string;
  onBack: () => void;
  onEdit: (id: string) => void;
}

const CampaignDetailScreen: React.FC<CampaignDetailProps> = ({ campaignId, onBack, onEdit }) => {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [media, setMedia] = useState<CampaignMedia | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const campaigns = storageService.getAllCampaigns();
      const found = campaigns.find(c => c.id === campaignId);
      if (found) {
        setCampaign(found);
        const m = await storageService.getMedia(campaignId);
        setMedia(m);
      }
      setLoading(false);
    };
    loadData();
  }, [campaignId]);

  const downloadVideo = () => {
    if (media?.videoUrl) {
      const link = document.createElement('a');
      link.href = media.videoUrl;
      link.download = `pipo_video_${campaignId}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="p-8 text-center">
        <p className="text-white">Campaña no encontrada.</p>
        <button onClick={onBack} className="mt-4 text-accent-cyan underline">Volver</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-24 animate-in fade-in duration-500">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background-dark/95 backdrop-blur-md p-4 md:p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
            <ArrowLeft className="text-white" size={20} />
          </button>
          <div>
            <h1 className="text-white font-black text-xl md:text-2xl uppercase tracking-tighter italic">Detalles de Campaña</h1>
            <p className="text-[10px] font-bold text-accent-cyan uppercase tracking-widest opacity-50">{campaign.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => onEdit(campaign.id)}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all flex items-center gap-2 px-4"
          >
            <Edit3 size={18} />
            <span className="text-xs font-bold uppercase tracking-widest hidden md:inline">Editar</span>
          </button>
        </div>
      </div>

      <div className="p-4 md:p-8 max-w-6xl mx-auto w-full space-y-8">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-surface-dark rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl aspect-video relative group">
              {media?.image ? (
                <img src={media.image} className="w-full h-full object-cover" alt="Campaign Visual" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-black/40 text-white/10">
                  <Megaphone size={64} />
                  <p className="mt-4 font-black uppercase tracking-[0.3em] text-xs">Sin imagen</p>
                </div>
              )}
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl ${campaign.status === 'active' ? 'bg-accent-green text-black' : 'bg-white/20 text-white'}`}>
                  {campaign.status}
                </span>
              </div>
            </div>

            <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-white text-xl font-black uppercase italic tracking-tight flex items-center gap-3">
                  <Type className="text-primary" size={20} />
                  Copy de Marketing
                </h2>
                <button className="p-2 text-text-secondary hover:text-white transition-colors">
                  <Share2 size={18} />
                </button>
              </div>
              <div className="p-6 bg-black/40 rounded-[2rem] border border-white/5">
                <p className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap">
                  {campaign.copyText || 'No se ha generado texto para esta campaña.'}
                </p>
              </div>
            </div>

            {media?.landingHtml && (
              <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
                <h2 className="text-white text-xl font-black uppercase italic tracking-tight flex items-center gap-3">
                  <Layout className="text-accent-purple" size={20} />
                  Landing Page
                </h2>
                <div className="bg-black/40 rounded-[2rem] border border-white/5 overflow-hidden min-h-[500px]">
                  <iframe 
                    srcDoc={media.landingHtml} 
                    className="w-full h-[500px] border-none"
                    title="Landing Preview"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
              <h3 className="text-white font-black uppercase italic tracking-tight text-sm">Información General</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-accent-cyan">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Creado el</div>
                    <div className="text-sm font-bold text-white">{new Date(campaign.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-accent-green">
                    <Users size={18} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Audiencia</div>
                    <div className="text-sm font-bold text-white">{campaign.audience}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-primary">
                    <Megaphone size={18} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Plataforma</div>
                    <div className="text-sm font-bold text-white">{campaign.platform || 'General'}</div>
                  </div>
                </div>
              </div>
            </div>

            {media?.videoUrl && (
              <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-4">
                <h3 className="text-white font-black uppercase italic tracking-tight text-sm flex items-center gap-2">
                  <Video className="text-primary" size={18} />
                  Video Generado
                </h3>
                <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                  <video src={media.videoUrl} controls className="w-full h-full object-cover" />
                </div>
                <button 
                  onClick={downloadVideo}
                  className="w-full py-3 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Download size={14} />
                  Descargar Video
                </button>
              </div>
            )}

            <div className="bg-gradient-to-br from-primary/10 to-accent-purple/10 p-8 rounded-[2.5rem] border border-white/5 space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles size={18} />
                <span className="text-xs font-black uppercase tracking-widest">IA Insight</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed italic">
                "Esta campaña tiene un tono altamente persuasivo ideal para tu audiencia de {campaign.audience}. Pipo recomienda publicarla en horas pico de engagement."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetailScreen;
