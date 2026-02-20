import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Bot, 
  Sparkles, 
  MessageSquare, 
  Shield, 
  Zap,
  Loader2,
  Wand2
} from 'lucide-react';

const AgentConfigScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [loading, setLoading] = useState(false);
  const [agent, setAgent] = useState({
    name: 'Pipo Principal',
    role: 'Asistente General',
    integration: 'n8n',
    systemInstruction: 'Eres Pipo, el asistente inteligente de este comercio. Tu objetivo es ayudar a los clientes con sus dudas, gestionar reservas y promocionar los platos del día de forma persuasiva pero amable.',
    temperature: 0.7,
  });

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Configuración del agente guardada.');
      onBack();
    }, 1000);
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
            <h1 className="text-white font-black text-xl md:text-2xl uppercase tracking-tighter italic">Configurar Agente</h1>
            <p className="text-[10px] font-bold text-accent-green uppercase tracking-widest opacity-50">Personaliza el cerebro de tu negocio</p>
          </div>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="bg-accent-green text-background-dark px-6 py-2.5 rounded-xl font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-lg shadow-accent-green/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Guardar Cambios
        </button>
      </div>

      <div className="p-4 md:p-8 max-w-4xl mx-auto w-full space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Basic Info */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center space-y-4 shadow-2xl">
              <div className="w-24 h-24 bg-accent-green/10 rounded-[2rem] flex items-center justify-center text-accent-green border border-accent-green/20 shadow-xl shadow-accent-green/10">
                <Bot size={48} />
              </div>
              <div>
                <h3 className="text-white font-black text-lg uppercase italic tracking-tight">{agent.name}</h3>
                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{agent.role}</p>
              </div>
              <button className="text-[10px] font-bold text-accent-cyan uppercase tracking-widest hover:underline">Cambiar Avatar</button>
            </div>

            <div className="bg-surface-dark p-6 rounded-[2rem] border border-white/5 space-y-4">
              <h4 className="text-white font-black uppercase italic tracking-tight text-xs flex items-center gap-2">
                <Shield className="text-accent-purple" size={16} />
                Seguridad & Límites
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Filtro de Contenido</span>
                  <div className="w-8 h-4 bg-accent-green rounded-full relative">
                    <div className="absolute right-1 top-1 w-2 h-2 bg-white rounded-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Modo Estricto</span>
                  <div className="w-8 h-4 bg-white/10 rounded-full relative">
                    <div className="absolute left-1 top-1 w-2 h-2 bg-white/20 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Configuration */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
                    <Sparkles className="text-accent-cyan" size={20} />
                    Instrucciones del Sistema
                  </h3>
                  <button className="text-[10px] font-bold text-accent-cyan uppercase tracking-widest flex items-center gap-1 hover:underline">
                    <Wand2 size={12} />
                    Auto-Optimizar
                  </button>
                </div>
                <textarea 
                  value={agent.systemInstruction}
                  onChange={e => setAgent(prev => ({ ...prev, systemInstruction: e.target.value }))}
                  className="w-full h-48 bg-black/40 border border-white/10 rounded-[2rem] p-6 text-white text-sm leading-relaxed focus:border-accent-green focus:outline-none resize-none"
                  placeholder="Define la personalidad y objetivos del agente..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Integración Principal</label>
                  <select 
                    value={agent.integration}
                    onChange={e => setAgent(prev => ({ ...prev, integration: e.target.value }))}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                  >
                    <option value="n8n">n8n (Workflows)</option>
                    <option value="make">Make (Integromat)</option>
                    <option value="langchain">LangChain (Custom)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Creatividad (Temp)</label>
                    <span className="text-[10px] font-black text-accent-green">{agent.temperature}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.1" 
                    value={agent.temperature}
                    onChange={e => setAgent(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                    className="w-full accent-accent-green"
                  />
                </div>
              </div>
            </div>

            <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
              <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
                <Zap className="text-primary" size={20} />
                Prueba de Respuesta
              </h3>
              <div className="flex gap-4">
                <input 
                  placeholder="Hazle una pregunta de prueba..."
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-primary focus:outline-none"
                />
                <button className="p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.05] transition-all">
                  <MessageSquare size={20} />
                </button>
              </div>
              <div className="p-6 bg-black/40 rounded-2xl border border-white/5 min-h-[100px] flex items-center justify-center">
                <p className="text-xs text-text-secondary italic opacity-30">La respuesta de prueba aparecerá aquí...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentConfigScreen;
