import React from 'react';
import { Screen } from '../types';
import { 
  LayoutDashboard, 
  Bot, 
  BarChart3, 
  Activity, 
  Users, 
  Megaphone, 
  Settings, 
  LogOut,
  X,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onNavigate, onLogout, isOpen, setIsOpen }) => {
  const menuItems = [
    { id: Screen.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: Screen.CAMPAIGNS, label: 'Biblioteca Pipo', icon: Megaphone },
    { id: Screen.AGENTS, label: 'Agentes IA', icon: Bot },
    { id: Screen.ANALYTICS, label: 'Analíticas', icon: BarChart3 },
    { id: Screen.LIVE_MONITOR, label: 'Monitor en Vivo', icon: Activity },
    { id: Screen.SETTINGS, label: 'Configuración', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-surface-dark border-r border-white/5 transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                <Sparkles className="text-white" size={20} />
              </div>
              <span className="text-white font-black text-xl tracking-tighter italic uppercase">PipoStudio</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="md:hidden text-white/50 hover:text-white">
              <X size={24} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group
                  ${currentScreen === item.id 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'text-text-secondary hover:bg-white/5 hover:text-white'}
                `}
              >
                <item.icon size={20} className={currentScreen === item.id ? 'text-white' : 'group-hover:text-accent-cyan transition-colors'} />
                <span className="font-bold text-sm uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-white/5">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-text-secondary hover:bg-primary/10 hover:text-primary transition-all group"
            >
              <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
              <span className="font-bold text-sm uppercase tracking-widest">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
