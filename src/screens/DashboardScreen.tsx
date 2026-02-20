import React, { useRef, useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Megaphone, 
  Bot, 
  ArrowUpRight, 
  Plus,
  Sparkles,
  Zap,
  Upload,
  FileText,
  Trash2,
  Loader2
} from 'lucide-react';
import { storageService } from '../services/storageService';

interface DashboardProps {
  onNavigateCampaigns: () => void;
  onNavigateAgents: () => void;
  onCreateCampaign: () => void;
}

const DashboardScreen: React.FC<DashboardProps> = ({ onNavigateCampaigns, onNavigateAgents, onCreateCampaign }) => {
  const [knowledge, setKnowledge] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setKnowledge(storageService.getKnowledge());
  }, []);

  const stats = [
    { label: 'Visitas Estimadas', value: '1,284', change: '+12%', icon: Users, color: 'text-accent-cyan' },
    { label: 'Campañas Activas', value: '8', change: '+2', icon: Megaphone, color: 'text-primary' },
    { label: 'Interacciones IA', value: '452', change: '+24%', icon: Bot, color: 'text-accent-green' },
    { label: 'ROI Estimado', value: '3.4x', change: '+0.5', icon: TrendingUp, color: 'text-accent-purple' },
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    // Simulate processing
    setTimeout(() => {
      const newItem = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type || 'application/octet-stream',
        date: new Date().toISOString(),
      };
      storageService.saveKnowledge(newItem);
      setKnowledge(storageService.getKnowledge());
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 1500);
  };

  const handleDeleteKnowledge = (id: string) => {
    storageService.deleteKnowledge(id);
    setKnowledge(storageService.getKnowledge());
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept=".pdf,.doc,.docx,.txt,image/*"
      />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-white text-3xl md:text-4xl font-black uppercase italic tracking-tighter">Panel de Control</h1>
          <p className="text-text-secondary mt-1 font-medium">Bienvenido de nuevo. Pipo ha estado trabajando mientras tú no estabas.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-surface-dark border border-white/5 rounded-xl flex items-center gap-2">
            <Zap size={16} className="text-accent-cyan animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Sistema Optimizado</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-surface-dark p-6 rounded-[2rem] border border-white/5 shadow-xl hover:border-white/10 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-white/5 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div className="flex items-center gap-1 text-accent-green text-xs font-bold">
                <ArrowUpRight size={14} />
                {stat.change}
              </div>
            </div>
            <div className="text-3xl font-black text-white mb-1 tracking-tight">{stat.value}</div>
            <div className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-60">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-white text-xl font-black uppercase italic tracking-tight flex items-center gap-3">
            <Sparkles className="text-primary" size={20} />
            Acciones Inteligentes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={onCreateCampaign}
              className="flex items-center gap-4 p-6 bg-primary/10 border border-primary/20 rounded-[2rem] hover:bg-primary/20 transition-all group text-left"
            >
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                <Plus size={24} />
              </div>
              <div>
                <div className="text-white font-black uppercase italic tracking-tight">Nueva Campaña</div>
                <div className="text-xs text-text-secondary font-medium">Genera copy e imágenes con IA</div>
              </div>
            </button>
            <button 
              onClick={onNavigateAgents}
              className="flex items-center gap-4 p-6 bg-accent-cyan/10 border border-accent-cyan/20 rounded-[2rem] hover:bg-accent-cyan/20 transition-all group text-left"
            >
              <div className="w-12 h-12 bg-accent-cyan rounded-2xl flex items-center justify-center text-background-dark shadow-lg shadow-accent-cyan/20 group-hover:scale-110 transition-transform">
                <Bot size={24} />
              </div>
              <div>
                <div className="text-white font-black uppercase italic tracking-tight">Entrenar Agente</div>
                <div className="text-xs text-text-secondary font-medium">Personaliza la voz de tu negocio</div>
              </div>
            </button>
          </div>

          {/* Knowledge / Training Section */}
          <div className="bg-surface-dark rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-white font-black uppercase italic tracking-tight">Entrenamiento Inteligente</h3>
                <span className="text-[9px] px-2 py-0.5 bg-accent-green/20 text-accent-green rounded-full font-black uppercase tracking-widest">Beta</span>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                Subir Conocimiento
              </button>
            </div>
            <div className="p-6">
              {knowledge.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center opacity-20 space-y-4">
                  <FileText size={48} />
                  <p className="font-black uppercase tracking-[0.3em] text-[10px]">Sube menús, PDFs o fotos para que Pipo aprenda</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {knowledge.map((item) => (
                    <div key={item.id} className="p-4 bg-black/20 rounded-2xl border border-white/5 flex items-center justify-between group">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-accent-cyan flex-shrink-0">
                          <FileText size={20} />
                        </div>
                        <div className="overflow-hidden">
                          <div className="text-xs font-bold text-white truncate">{item.name}</div>
                          <div className="text-[9px] text-text-secondary uppercase tracking-widest">{new Date(item.date).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteKnowledge(item.id)}
                        className="p-2 text-text-secondary hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-primary/20 to-accent-purple/20 p-8 rounded-[2.5rem] border border-white/10 relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
            <h3 className="text-white font-black text-2xl uppercase italic tracking-tighter mb-4 relative z-10">Pipo Pro</h3>
            <p className="text-sm text-text-secondary font-medium mb-6 relative z-10 leading-relaxed">Desbloquea análisis avanzados y generación de video en 4K para tu comercio.</p>
            <button className="w-full py-4 bg-white text-background-dark font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all relative z-10">
              Actualizar Ahora
            </button>
          </div>

          <div className="bg-surface-dark p-6 rounded-[2.5rem] border border-white/5">
            <h3 className="text-white font-black uppercase italic tracking-tight mb-4">Estado de la IA</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-text-secondary uppercase tracking-widest">Gemini 3.1 Pro</span>
                <span className="text-[10px] px-2 py-0.5 bg-accent-green/20 text-accent-green rounded-full font-black uppercase">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-text-secondary uppercase tracking-widest">Veo Video Engine</span>
                <span className="text-[10px] px-2 py-0.5 bg-accent-green/20 text-accent-green rounded-full font-black uppercase">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-text-secondary uppercase tracking-widest">Live Audio API</span>
                <span className="text-[10px] px-2 py-0.5 bg-accent-cyan/20 text-accent-cyan rounded-full font-black uppercase">Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;
