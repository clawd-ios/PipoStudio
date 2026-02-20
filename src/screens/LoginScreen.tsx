
import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, Key, AlertTriangle, ExternalLink, UserPlus, LogIn, User, BarChart3, PieChart, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
  language: 'es' | 'en' | 'ru';
  setLanguage: (lang: 'es' | 'en' | 'ru') => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, language, setLanguage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('user_gemini_api_key') || '');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  
  const t = {
    es: { title: "PipoStudio", subtitle: "Inteligencia para tu negocio", loginBtn: "Entrar al Panel", registerBtn: "Unirse a PipoStudio", toggleRegister: "¿Nuevo aquí? Regístrate", toggleLogin: "¿Ya tienes cuenta? Entrar", apiKeyPlaceholder: "Ingresa tu Gemini API Key" },
    en: { title: "PipoStudio", subtitle: "Business Intelligence", loginBtn: "Enter Dashboard", registerBtn: "Join PipoStudio", toggleRegister: "New here? Register", toggleLogin: "Already member? Login", apiKeyPlaceholder: "Enter your Gemini API Key" },
    ru: { title: "PipoStudio", subtitle: "Интеллект для бизнеса", loginBtn: "Войти", registerBtn: "Создать аккаунт", toggleRegister: "Нет аккаунта?", toggleLogin: "Уже есть аккаунт?", apiKeyPlaceholder: "Введите Gemini API Key" }
  }[language];

  const handleAuthAction = () => {
    if (!apiKey.trim()) {
      setError(language === 'es' ? 'Por favor, ingresa tu API Key para continuar' : 'Please enter your API Key to continue');
      return;
    }
    localStorage.setItem('user_gemini_api_key', apiKey.trim());
    onLogin();
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background-dark items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Quirky Elements (Deco from image) */}
      <div className="absolute top-1/4 left-10 md:left-1/4 text-accent-cyan opacity-20 floating animate-pulse">
        <BarChart3 size={64} />
      </div>
      <div className="absolute bottom-1/4 right-10 md:right-1/4 text-accent-green opacity-20 floating" style={{ animationDelay: '1s' }}>
        <PieChart size={64} />
      </div>
      <div className="absolute top-10 right-10 text-accent-cyan opacity-10 floating" style={{ animationDelay: '2s' }}>
        <ShieldCheck size={48} />
      </div>

      <div className="w-full max-w-md flex flex-col items-center z-10">
        {/* PIPO MASCOT (The Red Circle from image) */}
        <div className="relative mb-8 md:mb-12 animate-in zoom-in duration-700">
           <div className="w-32 h-32 md:w-40 md:h-40 bg-primary rounded-full pipo-glow flex flex-col items-center justify-center border-4 border-black relative">
              {/* Antennae (Visual cue from image) */}
              <div className="absolute -top-8 -left-3 md:-top-10 md:-left-4 w-10 h-10 md:w-12 md:h-12 border-t-4 border-l-4 border-accent-cyan rounded-tl-full rotate-[15deg] opacity-50"></div>
              <div className="absolute -top-8 -right-3 md:-top-10 md:-right-4 w-10 h-10 md:w-12 md:h-12 border-t-4 border-r-4 border-accent-cyan rounded-tr-full rotate-[-15deg] opacity-50"></div>
              
              <div className="flex gap-6 md:gap-8 mb-3 md:mb-4">
                 <div className="w-3 h-3 md:w-4 md:h-4 bg-black rounded-full animate-bounce"></div>
                 <div className="w-3 h-3 md:w-4 md:h-4 bg-black rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <div className="w-12 h-1 md:w-16 md:h-1 bg-black rounded-full"></div>
           </div>
           {/* Floaties labels (aesthetic from image) */}
           <div className="absolute -right-12 md:-right-20 top-4 bg-black/40 border border-accent-cyan/50 text-accent-cyan px-2 py-1 rounded text-[8px] md:text-[10px] font-bold tracking-tighter animate-pulse whitespace-nowrap">SUSTAINABLE GROWTH</div>
           <div className="absolute -left-8 md:-left-12 bottom-4 bg-black/40 border border-accent-green/50 text-accent-green px-2 py-1 rounded text-[8px] md:text-[10px] font-bold tracking-tighter whitespace-nowrap">LOCAL INSIGHTS</div>
        </div>
        
        <h2 className="text-white text-3xl md:text-4xl font-black mb-1 tracking-tighter italic uppercase text-center">{t.title}</h2>
        <p className="text-accent-cyan text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] mb-8 opacity-70 text-center">{t.subtitle}</p>

        <div className="w-full space-y-4 bg-surface-dark/40 p-6 md:p-8 rounded-3xl border border-white/5 backdrop-blur-xl shadow-2xl">
          
          {isRegistering && (
             <div className="relative">
                <User className="absolute left-4 top-3.5 text-text-secondary" size={18} />
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nombre del Comercio" className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white placeholder-text-secondary/50 focus:border-accent-cyan focus:outline-none" />
             </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-text-secondary" size={18} />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@negocio.com" className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white placeholder-text-secondary/50 focus:border-accent-cyan focus:outline-none" />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-text-secondary" size={18} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white placeholder-text-secondary/50 focus:border-accent-cyan focus:outline-none" />
          </div>

          <div className="relative">
            <Key className="absolute left-4 top-3.5 text-accent-cyan" size={18} />
            <input 
              type="password" 
              value={apiKey} 
              onChange={e => { setApiKey(e.target.value); setError(''); }} 
              placeholder={t.apiKeyPlaceholder} 
              className={`w-full bg-black/40 border ${error ? 'border-primary' : 'border-white/10'} rounded-xl py-3 pl-11 pr-4 text-white placeholder-text-secondary/50 focus:border-accent-cyan focus:outline-none transition-colors`} 
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-primary text-[10px] font-bold uppercase tracking-widest animate-shake">
              <AlertTriangle size={12} />
              {error}
            </div>
          )}

          <button 
            onClick={handleAuthAction}
            className="w-full bg-primary text-white font-black py-4 rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
          >
            {isRegistering ? <UserPlus size={18} /> : <LogIn size={18} />}
            {isRegistering ? t.registerBtn : t.loginBtn}
          </button>

          <button onClick={() => setIsRegistering(!isRegistering)} className="w-full text-center text-[10px] font-bold text-text-secondary uppercase tracking-widest hover:text-white transition-colors">
             {isRegistering ? t.toggleLogin : t.toggleRegister}
          </button>
        </div>
      </div>

      {/* Language Switcher */}
      <div className="mt-8 flex gap-4 opacity-50 hover:opacity-100 transition-opacity">
        {['es', 'en', 'ru'].map(lang => (
          <button key={lang} onClick={() => setLanguage(lang as any)} className={`text-[10px] font-bold uppercase tracking-widest ${language === lang ? 'text-accent-cyan underline underline-offset-4' : 'text-text-secondary'}`}>
            {lang}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LoginScreen;
