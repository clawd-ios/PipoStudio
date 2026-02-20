import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Plus, 
  Settings2, 
  Activity, 
  Trash2, 
  Power,
  Search,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Agent } from '../types';

const AgentListScreen: React.FC<{ onConfig: () => void }> = ({ onConfig }) => {
  const [agents, setAgents] = useState<Agent[]>([
    { id: '1', name: 'Pipo Principal', role: 'Asistente General', status: 'active', integration: 'n8n', description: 'IA central que gestiona el negocio y responde dudas generales.' },
    { id: '2', name: 'Copywriter Pro', role: 'Marketing', status: 'active', integration: 'make', description: 'Especialista en generar copies persuasivos para redes sociales.' },
    { id: '3', name: 'Soporte Reservas', role: 'Atención al Cliente', status: 'paused', integration: 'langchain', description: 'Gestiona reservas y cancelaciones vía WhatsApp.' },
  ]);

  const [search, setSearch] = useState('');

  const filtered = agents.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-white text-3xl md:text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            <Bot className="text-accent-green" size={32} />
            Agentes IA
          </h1>
          <p className="text-text-secondary mt-1 font-medium">Gestiona y entrena a tus empleados virtuales.</p>
        </div>
        <button 
          onClick={onConfig}
          className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm flex items-center gap-3 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
        >
          <Plus size={20} />
          Nuevo Agente
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
        <input 
          className="w-full bg-surface-dark border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-accent-green transition-all shadow-xl" 
          placeholder="Buscar agentes por nombre o rol..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(agent => (
          <div key={agent.id} className="bg-surface-dark border border-white/5 rounded-[2.5rem] p-8 space-y-6 hover:border-accent-green/30 transition-all group shadow-2xl relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700 ${agent.status === 'active' ? 'text-accent-green' : 'text-primary'}`}>
              <Bot size={80} />
            </div>
            
            <div className="flex items-center justify-between relative z-10">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${agent.status === 'active' ? 'bg-accent-green/20 text-accent-green' : 'bg-primary/20 text-primary'}`}>
                <Bot size={24} />
              </div>
              <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${agent.status === 'active' ? 'bg-accent-green/20 text-accent-green' : 'bg-primary/20 text-primary'}`}>
                {agent.status}
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="text-white font-black text-xl uppercase italic tracking-tight group-hover:text-accent-green transition-colors">{agent.name}</h3>
              <p className="text-[10px] font-bold text-accent-cyan uppercase tracking-widest mt-1">{agent.role}</p>
            </div>

            <p className="text-xs text-text-secondary font-medium leading-relaxed line-clamp-2 relative z-10 opacity-60">
              {agent.description}
            </p>

            <div className="flex items-center justify-between pt-6 border-t border-white/5 relative z-10">
              <div className="flex gap-2">
                <button className="p-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all">
                  <Power size={18} />
                </button>
                <button className="p-2.5 bg-white/5 hover:bg-primary/10 text-text-secondary hover:text-primary rounded-xl transition-all">
                  <Trash2 size={18} />
                </button>
              </div>
              <button 
                onClick={onConfig}
                className="flex items-center gap-2 px-4 py-2 bg-accent-green text-background-dark font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-accent-green/20 hover:scale-[1.05] transition-all"
              >
                Configurar
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ))}

        <button 
          onClick={onConfig}
          className="border-2 border-dashed border-white/5 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center space-y-4 hover:border-accent-green/20 hover:bg-accent-green/5 transition-all group"
        >
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-white/20 group-hover:text-accent-green group-hover:scale-110 transition-all">
            <Plus size={32} />
          </div>
          <div>
            <div className="text-white font-black uppercase italic tracking-tight">Crear Nuevo Agente</div>
            <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest mt-1">Expande tu equipo IA</p>
          </div>
        </button>
      </div>

      {/* Training Insight */}
      <div className="bg-gradient-to-r from-accent-green/20 to-accent-cyan/20 p-8 rounded-[2.5rem] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-accent-green rounded-[1.5rem] flex items-center justify-center text-background-dark shadow-xl shadow-accent-green/20">
            <Sparkles size={32} />
          </div>
          <div>
            <h3 className="text-white font-black text-xl uppercase italic tracking-tight">Entrenamiento Inteligente</h3>
            <p className="text-sm text-text-secondary font-medium">Pipo puede aprender de tus menús, PDFs y fotos para responder mejor.</p>
          </div>
        </div>
        <button className="px-8 py-3 bg-white text-background-dark font-black uppercase tracking-widest text-xs rounded-xl shadow-xl hover:scale-[1.05] transition-all whitespace-nowrap">
          Subir Conocimiento
        </button>
      </div>
    </div>
  );
};

export default AgentListScreen;
