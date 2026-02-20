
import React, { useState, useEffect, useRef } from 'react';
import { Screen } from './types';
import Sidebar from './components/Sidebar';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import AgentConfigScreen from './screens/AgentConfigScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import LiveMonitorScreen from './screens/LiveMonitorScreen';
import AgentListScreen from './screens/AgentListScreen';
import CampaignListScreen from './screens/CampaignListScreen';
import CreateCampaignScreen from './screens/CreateCampaignScreen';
import GammaConfigScreen from './screens/GammaConfigScreen';
import SettingsScreen from './screens/SettingsScreen';
import CampaignDetailScreen from './screens/CampaignDetailScreen';
import { Menu, MessageSquare, X, Send, Bot, Sparkles, Loader2, Search, MapPin, Brain } from 'lucide-react';
import { chatWithGemini } from './services/geminiService';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.LOGIN);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [viewingCampaignId, setViewingCampaignId] = useState<string | null>(null);
  
  // Chatbot state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', text: string, sources?: any[] }[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatOptions, setChatOptions] = useState({ useSearch: false, useMaps: false, useThinking: false });
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [language, setLanguage] = useState<'es' | 'en' | 'ru'>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved === 'en' || saved === 'ru') ? saved : 'es';
  });

  useEffect(() => {
    localStorage.setItem('app_language', language);
  }, [language]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  const handleLogin = () => setCurrentScreen(Screen.DASHBOARD);
  const handleLogout = () => {
    setSelectedCampaignId(null);
    setCurrentScreen(Screen.LOGIN);
  };

  const handleCreateNew = () => {
    setSelectedCampaignId(null);
    setCurrentScreen(Screen.CREATE_CAMPAIGN);
  };

  const handleEditCampaign = (id: string) => {
    setSelectedCampaignId(id);
    setCurrentScreen(Screen.CREATE_CAMPAIGN);
  };

  const handleViewCampaign = (id: string) => {
    setViewingCampaignId(id);
    setCurrentScreen(Screen.CAMPAIGN_DETAIL);
  };

  const handleSendChat = async () => {
    if (!chatMessage.trim() || isChatLoading) return;
    
    const userMsg = chatMessage.trim();
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    const response = await chatWithGemini(userMsg, chatOptions);
    setChatHistory(prev => [...prev, { role: 'model', text: response.text, sources: response.sources }]);
    setIsChatLoading(false);
  };

  if (currentScreen === Screen.LOGIN) {
    return <LoginScreen onLogin={handleLogin} language={language} setLanguage={setLanguage} />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.DASHBOARD: return (
        <DashboardScreen 
          onNavigateCampaigns={() => setCurrentScreen(Screen.CAMPAIGNS)}
          onNavigateAgents={() => setCurrentScreen(Screen.AGENTS)}
          onCreateCampaign={handleCreateNew}
        />
      );
      case Screen.AGENT_CONFIG: return <AgentConfigScreen onBack={() => setCurrentScreen(Screen.AGENTS)} />;
      case Screen.AGENTS: return <AgentListScreen onConfig={() => setCurrentScreen(Screen.AGENT_CONFIG)} />;
      case Screen.ANALYTICS: return <AnalyticsScreen />;
      case Screen.LIVE_MONITOR: return <LiveMonitorScreen language={language === 'ru' ? 'en' : language} />;
      case Screen.CAMPAIGNS: return <CampaignListScreen onCreate={handleCreateNew} onEdit={handleEditCampaign} onView={handleViewCampaign} />;
      case Screen.CREATE_CAMPAIGN: return <CreateCampaignScreen campaignId={selectedCampaignId} onBack={() => setCurrentScreen(Screen.CAMPAIGNS)} onNavigateGamma={() => setCurrentScreen(Screen.GAMMA_CONFIG)} />;
      case Screen.CAMPAIGN_DETAIL: return <CampaignDetailScreen campaignId={viewingCampaignId!} onBack={() => setCurrentScreen(Screen.CAMPAIGNS)} onEdit={handleEditCampaign} />;
      case Screen.GAMMA_CONFIG: return <GammaConfigScreen onBack={() => setCurrentScreen(Screen.CREATE_CAMPAIGN)} />;
      case Screen.SETTINGS: return <SettingsScreen language={language} setLanguage={setLanguage} />;
      default: return (
        <DashboardScreen 
          onNavigateCampaigns={() => setCurrentScreen(Screen.CAMPAIGNS)}
          onNavigateAgents={() => setCurrentScreen(Screen.AGENTS)}
          onCreateCampaign={handleCreateNew}
        />
      );
    }
  };

  return (
    <div className="flex h-screen bg-background-dark overflow-hidden">
      <Sidebar 
        currentScreen={currentScreen} 
        onNavigate={(s) => { setCurrentScreen(s); if(s !== Screen.CREATE_CAMPAIGN) setSelectedCampaignId(null); }} 
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="md:hidden flex items-center justify-between p-4 bg-background-dark border-b border-white/5 z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="text-white"><Menu size={24} /></button>
          <span className="text-white font-bold">PipoStudio AI</span>
          <div className="w-6" />
        </div>
        <main className="flex-1 overflow-y-auto scrollbar-hide">
          {renderScreen()}
        </main>
      </div>

      {/* Global Chatbot */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
        {isChatOpen && (
          <div className="w-[350px] md:w-[400px] h-[500px] bg-surface-dark border border-white/10 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-6 bg-primary text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <div>
                  <div className="font-black uppercase italic tracking-tight text-sm">Chat con Pipo</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest opacity-70">Gemini 3.1 Pro Active</div>
                </div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-4 scrollbar-hide bg-black/20">
              {chatHistory.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20 space-y-4">
                  <Sparkles size={48} />
                  <p className="font-black uppercase tracking-[0.3em] text-[10px]">¿En qué puedo ayudarte hoy?</p>
                </div>
              )}
              {chatHistory.map((chat, i) => (
                <div key={i} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${chat.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white/5 text-text-primary border border-white/5 rounded-tl-none'}`}>
                    {chat.text}
                    {chat.sources && (
                      <div className="mt-3 pt-3 border-t border-white/10 space-y-1">
                        <div className="text-[9px] font-black uppercase tracking-widest opacity-50">Fuentes:</div>
                        {chat.sources.map((s: any, idx: number) => (
                          <a key={idx} href={s.web?.uri} target="_blank" rel="noreferrer" className="block text-[10px] text-accent-cyan hover:underline truncate">
                            {s.web?.title || s.web?.uri}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5">
                    <Loader2 size={16} className="animate-spin text-primary" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-black/40 border-t border-white/5 space-y-4">
              <div className="flex gap-2">
                <button 
                  onClick={() => setChatOptions(prev => ({ ...prev, useSearch: !prev.useSearch }))}
                  className={`flex-1 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${chatOptions.useSearch ? 'bg-accent-cyan/20 border-accent-cyan text-accent-cyan' : 'bg-white/5 border-white/10 text-white/30'}`}
                >
                  <Search size={10} /> Search
                </button>
                <button 
                  onClick={() => setChatOptions(prev => ({ ...prev, useMaps: !prev.useMaps }))}
                  className={`flex-1 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${chatOptions.useMaps ? 'bg-accent-green/20 border-accent-green text-accent-green' : 'bg-white/5 border-white/10 text-white/30'}`}
                >
                  <MapPin size={10} /> Maps
                </button>
                <button 
                  onClick={() => setChatOptions(prev => ({ ...prev, useThinking: !prev.useThinking }))}
                  className={`flex-1 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${chatOptions.useThinking ? 'bg-accent-purple/20 border-accent-purple text-accent-purple' : 'bg-white/5 border-white/10 text-white/30'}`}
                >
                  <Brain size={10} /> Think
                </button>
              </div>
              <div className="flex gap-2">
                <input 
                  value={chatMessage}
                  onChange={e => setChatMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                  placeholder="Escribe a Pipo..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-primary focus:outline-none"
                />
                <button 
                  onClick={handleSendChat}
                  className="p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.05] active:scale-95 transition-all"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
        )}
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-90 ${isChatOpen ? 'bg-surface-dark text-white border border-white/10' : 'bg-primary text-white'}`}
        >
          {isChatOpen ? <X size={28} /> : <MessageSquare size={28} />}
          {!isChatOpen && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent-green rounded-full border-2 border-background-dark animate-bounce" />
          )}
        </button>
      </div>
    </div>
  );
};

export default App;
