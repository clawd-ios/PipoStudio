
import React, { useState, useEffect } from 'react';
import { Grid, Search, Filter, Eye, Pause, Trash2, Plus, Calendar, Download, Share2, Loader2, Megaphone, FileJson, AlertTriangle, Edit3 } from 'lucide-react';
import { Campaign, CampaignMedia } from '../types';
import { storageService } from '../services/storageService';
import JSZip from 'jszip';

const CampaignThumbnail: React.FC<{ id: string }> = ({ id }) => {
  const [media, setMedia] = useState<CampaignMedia | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storageService.getMedia(id).then(m => {
      setMedia(m);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="w-full h-full bg-white/5 animate-pulse rounded-xl" />;

  if (media?.image) {
    return <img src={media.image} className="w-full h-full object-cover rounded-xl" alt="Preview" />;
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-primary/5 rounded-xl border border-primary/10">
      <Megaphone className="text-primary/20" size={24} />
    </div>
  );
};

interface CampaignListProps {
  onCreate: () => void;
  onEdit: (id: string) => void;
  onView: (id: string) => void;
}

const CampaignListScreen: React.FC<CampaignListProps> = ({ onCreate, onEdit, onView }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [search, setSearch] = useState('');
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = () => {
    setCampaigns(storageService.getAllCampaigns());
  };

  const handleDelete = async (id: string) => {
    await storageService.deleteCampaign(id);
    setCampaigns(prev => prev.filter(c => c.id !== id));
    setDeleteConfirmId(null);
  };

  const handleExportAllJSON = () => {
    const data = storageService.getAllCampaigns();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pipo_campaigns_export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportZip = async (e: React.MouseEvent, campaign: Campaign) => {
    e.stopPropagation();
    setExportingId(campaign.id);
    try {
      const media = await storageService.getMedia(campaign.id);
      const zip = new JSZip();
      const folderName = (campaign.name || 'Campania_Pipo').replace(/\s+/g, '_');

      if (campaign.copyText) zip.file("marketing_copy.txt", campaign.copyText);
      
      if (media?.image) {
        const imgData = media.image.split(',')[1];
        zip.file("imagen_promo.png", imgData, { base64: true });
      }

      if (media?.videoUrl) {
        zip.file("enlace_video.txt", `Video URL: ${media.videoUrl}`);
      }

      // Added explicit cast to Blob to fix unknown type error
      const content = await zip.generateAsync({ type: "blob" }) as Blob;
      const file = new File([content], `${folderName}.zip`, { type: 'application/zip' });

      // Fallback: Descarga directa
      const downloadFallback = () => {
        const url = URL.createObjectURL(content);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${folderName}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      };

      if (navigator.share) {
        try {
          await navigator.share({
            files: [file],
            title: `Campaña: ${campaign.name}`,
            text: 'Activos generados con PipoStudio AI'
          });
        } catch (err: any) {
          console.warn("Share failed, falling back to download:", err.message);
          downloadFallback();
        }
      } else {
        downloadFallback();
      }
    } catch (err) {
      console.error("Error al exportar:", err);
      alert("Error crítico al generar el paquete de campaña.");
    } finally {
      setExportingId(null);
    }
  };

  const filtered = campaigns.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.audience.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-full pb-24 relative animate-in fade-in duration-500">
      <div className="sticky top-0 z-10 bg-background-dark/90 backdrop-blur-md p-4 md:p-6 border-b border-white/5 flex items-center justify-between">
         <div>
            <h1 className="text-white font-black text-xl md:text-2xl uppercase tracking-tighter italic">Biblioteca Pipo</h1>
            <p className="text-[9px] md:text-[10px] font-bold text-accent-cyan uppercase tracking-widest opacity-50">Gestiona tus promociones locales</p>
         </div>
         <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/10">
            <Megaphone size={16} className="md:w-[18px] md:h-[18px]" />
         </div>
      </div>

      <div className="p-4 md:p-6 space-y-6">
         <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
            <input 
              className="w-full bg-surface-dark/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-primary transition-all shadow-inner" 
              placeholder="Buscar por nombre o audiencia..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.length === 0 ? (
               <div className="col-span-full py-20 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[2rem] opacity-20">
                  <Plus size={64} className="mb-4" />
                  <p className="font-black uppercase tracking-[0.3em] text-sm">Sin campañas activas</p>
               </div>
            ) : filtered.map(campaign => (
              <div 
                key={campaign.id} 
                onClick={() => onView(campaign.id)}
                className="bg-surface-dark border border-white/5 rounded-[2.5rem] overflow-hidden hover:border-primary/30 transition-all cursor-pointer group shadow-xl hover:-translate-y-1"
              >
                 <div className="aspect-video w-full bg-black/40 relative">
                    <CampaignThumbnail id={campaign.id} />
                    <div className="absolute top-4 left-4">
                       <span className={`text-[9px] px-2.5 py-1 rounded-full font-black uppercase tracking-widest shadow-lg ${campaign.status === 'active' ? 'bg-accent-green text-black' : 'bg-white/10 text-white'}`}>
                          {campaign.status}
                       </span>
                    </div>
                 </div>

                 <div className="p-6">
                    <h3 className="text-white font-black text-xl mb-1 truncate uppercase italic tracking-tight group-hover:text-primary transition-colors">{campaign.name}</h3>
                    <p className="text-xs text-text-secondary line-clamp-2 mb-6 h-8 opacity-60 font-medium leading-relaxed">{campaign.audience}</p>
                    
                    <div className="flex items-center justify-between border-t border-white/5 pt-6">
                       <div className="flex items-center gap-2 text-text-secondary">
                          <Calendar size={12} className="text-accent-cyan"/>
                          <span className="text-[10px] font-bold uppercase tracking-tighter">{new Date(campaign.createdAt).toLocaleDateString()}</span>
                       </div>
                       
                       <div className="flex gap-2">
                          <button 
                            onClick={(e) => handleExportZip(e, campaign)}
                            disabled={exportingId === campaign.id}
                            className="p-2.5 bg-white/5 hover:bg-accent-cyan/10 text-text-secondary hover:text-accent-cyan rounded-xl transition-all"
                            title="Exportar ZIP"
                          >
                             {exportingId === campaign.id ? <Loader2 size={18} className="animate-spin" /> : <Download size={18}/>}
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); onEdit(campaign.id); }}
                            className="p-2.5 bg-white/5 hover:bg-accent-green/10 text-text-secondary hover:text-accent-green rounded-xl transition-all"
                            title="Editar"
                          >
                             <Edit3 size={18}/>
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(campaign.id); }}
                            className="p-2.5 bg-white/5 hover:bg-primary/10 text-text-secondary hover:text-primary rounded-xl transition-all"
                            title="Eliminar"
                          >
                             <Trash2 size={18}/>
                          </button>
                          <div className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                             <Eye size={18}/>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            ))}
         </div>
      </div>

      <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-30 flex flex-col gap-4">
         <button 
           onClick={handleExportAllJSON} 
           className="flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-2xl bg-surface-dark border border-white/10 shadow-2xl transition-all active:scale-90 hover:-rotate-12 group"
           title="Exportar todo como JSON"
         >
            <FileJson className="text-accent-cyan group-hover:scale-125 transition-transform" size={24} />
         </button>
         <button 
           onClick={onCreate} 
           className="flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-2xl bg-primary shadow-2xl shadow-primary/40 transition-all active:scale-90 hover:rotate-12 group"
           title="Crear Nueva Campaña"
         >
            <Plus className="text-white group-hover:scale-125 transition-transform md:w-8 md:h-8" size={28} />
         </button>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-surface-dark border border-white/10 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl space-y-6 animate-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-white font-black text-xl uppercase italic tracking-tight">¿Confirmar Eliminación?</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Esta acción eliminará permanentemente la campaña y todos sus archivos multimedia. No se puede deshacer.
              </p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 py-3 bg-primary text-white font-black uppercase tracking-widest text-xs rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignListScreen;
