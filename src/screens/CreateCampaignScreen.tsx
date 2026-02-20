import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Sparkles, 
  Type, 
  Image as ImageIcon, 
  Video, 
  Wand2, 
  Save, 
  Loader2, 
  RefreshCw,
  Check,
  Download,
  Share2,
  Trash2,
  Edit3,
  Maximize2,
  Layout,
  Eye,
  Upload
} from 'lucide-react';
import { Campaign, CampaignMedia } from '../types';
import { storageService } from '../services/storageService';
import { 
  generateMarketingCopy, 
  generateImageAI, 
  generateVideoAI, 
  editImageAI,
  refinePrompt,
  generateLandingPageHTML
} from '../services/geminiService';

interface CreateCampaignProps {
  campaignId: string | null;
  onBack: () => void;
  onNavigateGamma: () => void;
}

const CreateCampaignScreen: React.FC<CreateCampaignProps> = ({ campaignId, onBack, onNavigateGamma }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'copy' | 'image' | 'video' | 'landing'>('copy');
  
  const [campaign, setCampaign] = useState<Campaign>({
    id: campaignId || crypto.randomUUID(),
    name: '',
    status: 'active',
    audience: '',
    startDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    copyText: '',
    platform: 'Instagram'
  });

  const [media, setMedia] = useState<CampaignMedia>({
    id: campaign.id,
    image: undefined,
    videoUrl: undefined,
    landingHtml: undefined
  });

  const [imageConfig, setImageConfig] = useState({
    prompt: '',
    aspectRatio: '1:1',
    size: '1K'
  });

  const [videoPrompt, setVideoPrompt] = useState('');
  const [editInstructions, setEditInstructions] = useState('');
  const [videoRefImage, setVideoRefImage] = useState<string | null>(null);
  const videoRefInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (campaignId) {
      const existing = storageService.getAllCampaigns().find(c => c.id === campaignId);
      if (existing) setCampaign(existing);
      storageService.getMedia(campaignId).then(m => {
        if (m) {
          setMedia(m);
          if (m.image) setVideoRefImage(m.image);
        }
      });
    }
  }, [campaignId]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await storageService.saveCampaign(campaign);
      await storageService.saveMedia(campaign.id, media);
      alert('Campaña guardada con éxito.');
    } catch (error) {
      console.error(error);
      alert('Error al guardar.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCopy = async () => {
    if (!campaign.name || !campaign.audience) {
      alert('Por favor, indica el nombre y la audiencia del negocio.');
      return;
    }
    setLoading(true);
    const copy = await generateMarketingCopy(campaign.name, campaign.audience, campaign.platform);
    setCampaign(prev => ({ ...prev, copyText: copy }));
    setLoading(false);
  };

  const handleGenerateImage = async () => {
    if (!imageConfig.prompt) {
      alert('Ingresa un prompt para la imagen.');
      return;
    }
    setLoading(true);
    const img = await generateImageAI(imageConfig.prompt, imageConfig.aspectRatio, imageConfig.size);
    if (img) {
      setMedia(prev => ({ ...prev, image: img }));
      setVideoRefImage(img);
    }
    setLoading(false);
  };

  const handleEditImage = async () => {
    if (!media.image || !editInstructions) return;
    setLoading(true);
    const edited = await editImageAI(media.image, editInstructions);
    if (edited) {
      setMedia(prev => ({ ...prev, image: edited }));
      setVideoRefImage(edited);
    }
    setLoading(false);
  };

  const handleGenerateVideo = async () => {
    setLoading(true);
    const video = await generateVideoAI(videoPrompt || campaign.name, videoRefImage || undefined);
    if (video) setMedia(prev => ({ ...prev, videoUrl: video }));
    setLoading(false);
  };

  const handleGenerateLanding = async () => {
    if (!campaign.copyText) {
      alert('Primero genera el copy de marketing.');
      return;
    }
    setLoading(true);
    const html = await generateLandingPageHTML(campaign);
    setMedia(prev => ({ ...prev, landingHtml: html }));
    setLoading(false);
  };

  const handleRefinePrompt = async () => {
    if (!imageConfig.prompt) return;
    setLoading(true);
    const refined = await refinePrompt(imageConfig.prompt);
    setImageConfig(prev => ({ ...prev, prompt: refined }));
    setLoading(false);
  };

  const handleVideoRefUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setVideoRefImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const downloadVideo = () => {
    if (media.videoUrl) {
      const link = document.createElement('a');
      link.href = media.videoUrl;
      link.download = `pipo_video_${campaign.id}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="flex flex-col min-h-full pb-32 animate-in fade-in duration-500">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background-dark/95 backdrop-blur-md p-4 md:p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
            <ArrowLeft className="text-white" size={20} />
          </button>
          <div>
            <h1 className="text-white font-black text-xl md:text-2xl uppercase tracking-tighter italic">
              {campaignId ? 'Editar Campaña' : 'Nueva Campaña'}
            </h1>
            <p className="text-[10px] font-bold text-accent-cyan uppercase tracking-widest opacity-50">
              Crea contenido con Gemini Pro & Veo
            </p>
          </div>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="bg-primary text-white px-6 py-2.5 rounded-xl font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Guardar
        </button>
      </div>

      <div className="p-4 md:p-8 max-w-5xl mx-auto w-full space-y-8">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Nombre del Negocio / Campaña</label>
            <input 
              value={campaign.name}
              onChange={e => setCampaign(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Ej. Restaurante La Pipo"
              className="w-full bg-surface-dark border border-white/10 rounded-2xl px-4 py-3 text-white focus:border-accent-cyan focus:outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Audiencia / Concepto</label>
            <input 
              value={campaign.audience}
              onChange={e => setCampaign(prev => ({ ...prev, audience: e.target.value }))}
              placeholder="Ej. Amantes de la pizza artesanal"
              className="w-full bg-surface-dark border border-white/10 rounded-2xl px-4 py-3 text-white focus:border-accent-cyan focus:outline-none"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-surface-dark rounded-2xl border border-white/5 overflow-x-auto scrollbar-hide">
          {[
            { id: 'copy', label: 'Copywriting', icon: Type },
            { id: 'image', label: 'Imagen IA', icon: ImageIcon },
            { id: 'video', label: 'Video Veo', icon: Video },
            { id: 'landing', label: 'Landing Page', icon: Layout },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary text-white shadow-lg' : 'text-text-secondary hover:text-white'}`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-surface-dark rounded-[2.5rem] border border-white/5 p-6 md:p-8 shadow-2xl min-h-[400px]">
          {activeTab === 'copy' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
                  <Wand2 className="text-primary" size={20} />
                  Generador de Copy
                </h3>
                <select 
                  value={campaign.platform}
                  onChange={e => setCampaign(prev => ({ ...prev, platform: e.target.value }))}
                  className="bg-black/40 border border-white/10 rounded-lg px-3 py-1 text-[10px] font-bold text-accent-cyan uppercase tracking-widest focus:outline-none"
                >
                  <option>Instagram</option>
                  <option>Facebook</option>
                  <option>WhatsApp</option>
                  <option>Email</option>
                </select>
              </div>
              <textarea 
                value={campaign.copyText}
                onChange={e => setCampaign(prev => ({ ...prev, copyText: e.target.value }))}
                placeholder="El copy generado aparecerá aquí..."
                className="w-full h-64 bg-black/40 border border-white/10 rounded-[2rem] p-6 text-white placeholder-white/10 focus:border-primary focus:outline-none resize-none leading-relaxed"
              />
              <button 
                onClick={handleGenerateCopy}
                disabled={loading}
                className="w-full py-4 bg-primary/10 border border-primary/20 text-primary font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:bg-primary/20 transition-all flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                Generar con Gemini Flash
              </button>
            </div>
          )}

          {activeTab === 'image' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
                    <ImageIcon className="text-accent-cyan" size={20} />
                    Imagen con Nano Banana Pro
                  </h3>
                  <div className="space-y-4">
                    <div className="relative">
                      <textarea 
                        value={imageConfig.prompt}
                        onChange={e => setImageConfig(prev => ({ ...prev, prompt: e.target.value }))}
                        placeholder="Describe la imagen perfecta para tu negocio..."
                        className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm focus:border-accent-cyan focus:outline-none resize-none"
                      />
                      <button 
                        onClick={handleRefinePrompt}
                        className="absolute bottom-3 right-3 p-2 bg-accent-cyan/20 text-accent-cyan rounded-lg hover:bg-accent-cyan/30 transition-all"
                        title="Refinar Prompt"
                      >
                        <Wand2 size={16} />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-bold text-text-secondary uppercase tracking-widest">Relación de Aspecto</label>
                        <select 
                          value={imageConfig.aspectRatio}
                          onChange={e => setImageConfig(prev => ({ ...prev, aspectRatio: e.target.value }))}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="1:1">1:1 (Cuadrado)</option>
                          <option value="16:9">16:9 (Horizontal)</option>
                          <option value="9:16">9:16 (Vertical)</option>
                          <option value="4:3">4:3 (Clásico)</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-bold text-text-secondary uppercase tracking-widest">Resolución</label>
                        <select 
                          value={imageConfig.size}
                          onChange={e => setImageConfig(prev => ({ ...prev, size: e.target.value }))}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="1K">1K (Estándar)</option>
                          <option value="2K">2K (HD)</option>
                          <option value="4K">4K (Premium)</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      onClick={handleGenerateImage}
                      disabled={loading}
                      className="w-full py-4 bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:bg-accent-cyan/20 transition-all flex items-center justify-center gap-3"
                    >
                      {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                      Generar Imagen
                    </button>
                  </div>

                  {media.image && (
                    <div className="pt-6 border-t border-white/5 space-y-4">
                      <h4 className="text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                        <Edit3 size={14} className="text-accent-green" />
                        Edición Mágica (Nano Banana)
                      </h4>
                      <input 
                        value={editInstructions}
                        onChange={e => setEditInstructions(e.target.value)}
                        placeholder="Ej. Añade un filtro retro o cambia el fondo..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:border-accent-green focus:outline-none"
                      />
                      <button 
                        onClick={handleEditImage}
                        disabled={loading || !editInstructions}
                        className="w-full py-2 bg-accent-green/10 border border-accent-green/20 text-accent-green font-bold uppercase tracking-widest text-[10px] rounded-xl hover:bg-accent-green/20 transition-all disabled:opacity-30"
                      >
                        Aplicar Edición
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative aspect-square lg:aspect-auto bg-black/40 rounded-[2rem] border border-white/5 flex items-center justify-center overflow-hidden group">
                  {media.image ? (
                    <>
                      <img src={media.image} className="w-full h-full object-cover" alt="AI Generated" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                        <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"><Maximize2 size={20}/></button>
                        <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"><Download size={20}/></button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center space-y-4 opacity-20">
                      <ImageIcon size={64} className="mx-auto" />
                      <p className="font-black uppercase tracking-[0.3em] text-[10px]">Sin imagen generada</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'video' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
                    <Video className="text-primary" size={20} />
                    Video con Veo 3
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Genera videos cinematográficos de 5 segundos. Puedes usar una imagen de referencia para guiar a la IA.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-xl bg-black/40 border border-white/10 overflow-hidden flex items-center justify-center flex-shrink-0">
                        {videoRefImage ? (
                          <img src={videoRefImage} className="w-full h-full object-cover" alt="Ref" />
                        ) : (
                          <ImageIcon size={24} className="text-white/10" />
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Imagen de Referencia</div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => videoRefInput.current?.click()}
                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                          >
                            <Upload size={12} /> Subir
                          </button>
                          {media.image && (
                            <button 
                              onClick={() => setVideoRefImage(media.image!)}
                              className="px-3 py-1.5 bg-accent-cyan/10 text-accent-cyan rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                            >
                              Usar Generada
                            </button>
                          )}
                        </div>
                        <input type="file" ref={videoRefInput} onChange={handleVideoRefUpload} className="hidden" accept="image/*" />
                      </div>
                    </div>

                    <textarea 
                      value={videoPrompt}
                      onChange={e => setVideoPrompt(e.target.value)}
                      placeholder="Describe el movimiento o la escena del video..."
                      className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm focus:border-primary focus:outline-none resize-none"
                    />
                    
                    <button 
                      onClick={handleGenerateVideo}
                      disabled={loading}
                      className="w-full py-4 bg-primary/10 border border-primary/20 text-primary font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:bg-primary/20 transition-all flex items-center justify-center gap-3"
                    >
                      {loading ? <Loader2 size={18} className="animate-spin" /> : <Video size={18} />}
                      Generar Video (Veo)
                    </button>
                  </div>
                </div>

                <div className="relative aspect-video bg-black/40 rounded-[2rem] border border-white/5 flex items-center justify-center overflow-hidden group">
                  {media.videoUrl ? (
                    <>
                      <video 
                        src={media.videoUrl} 
                        controls 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={downloadVideo}
                          className="p-3 bg-black/60 hover:bg-black/80 rounded-full text-white shadow-xl"
                        >
                          <Download size={20} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center space-y-4 opacity-20">
                      <Video size={64} className="mx-auto" />
                      <p className="font-black uppercase tracking-[0.3em] text-[10px]">Sin video generado</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'landing' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
                  <Layout className="text-accent-purple" size={20} />
                  Landing Page IA
                </h3>
                <button 
                  onClick={handleGenerateLanding}
                  disabled={loading}
                  className="px-6 py-2 bg-accent-purple/10 border border-accent-purple/20 text-accent-purple font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-accent-purple/20 transition-all flex items-center gap-2"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                  Generar Landing
                </button>
              </div>

              <div className="bg-black/40 rounded-[2rem] border border-white/5 overflow-hidden min-h-[500px] relative">
                {media.landingHtml ? (
                  <iframe 
                    srcDoc={media.landingHtml} 
                    className="w-full h-[500px] border-none"
                    title="Landing Preview"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center opacity-20 space-y-4">
                    <Layout size={64} />
                    <p className="font-black uppercase tracking-[0.3em] text-[10px]">Genera una página web completa para tu campaña</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateCampaignScreen;
