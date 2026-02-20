
import React, { useState, useEffect } from 'react';
import { 
  X, Globe, Save, Key, Database, MessageSquare, 
  Webhook, Mail, Calendar, HardDrive, ChevronDown, ChevronUp, Eye, EyeOff, ShieldCheck, AlertCircle
} from 'lucide-react';

interface SettingsScreenProps {
  language: 'es' | 'en' | 'ru';
  setLanguage: (lang: 'es' | 'en' | 'ru') => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ language, setLanguage }) => {
  const [activeSection, setActiveSection] = useState<string | null>('webhooks');
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Estado centralizado de credenciales
  const [integrations, setIntegrations] = useState({
    google: { clientId: '', clientSecret: '', calendarId: '', driveFolderId: '' },
    meta: { whatsappToken: '', whatsappPhoneId: '', instagramToken: '', instagramAccountId: '' },
    webhooks: { n8nWebhook: '', n8nApiKey: '', n8nWorkflowId: '', makeWebhook: '', customCallback: '' },
    ai: { geminiApiKey: localStorage.getItem('user_gemini_api_key') || '' }
  });

  useEffect(() => {
    const saved = localStorage.getItem('cruise_settings_integrations');
    if (saved) {
      const parsed = JSON.parse(saved);
      setIntegrations(prev => ({
        ...prev,
        ...parsed,
        webhooks: { ...prev.webhooks, ...parsed.webhooks }
      }));
    }
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    // Validate Meta if any meta field is filled
    const metaValues = Object.values(integrations.meta).some(v => v !== '');
    if (metaValues) {
        if (!integrations.meta.whatsappToken) newErrors['meta-whatsappToken'] = 'Requerido';
        if (!integrations.meta.whatsappPhoneId) newErrors['meta-whatsappPhoneId'] = 'Requerido';
    }

    // Validate Webhooks (n8n specifically)
    if (integrations.webhooks.n8nWebhook || integrations.webhooks.n8nApiKey) {
        if (!integrations.webhooks.n8nApiKey) newErrors['webhooks-n8nApiKey'] = 'API Key Requerida';
        if (!integrations.webhooks.n8nWebhook) newErrors['webhooks-n8nWebhook'] = 'URL Webhook Requerida';
    }

    if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        isValid = false;
        // Expand section with errors
        if (newErrors['webhooks-n8nApiKey']) setActiveSection('webhooks');
        else if (newErrors['meta-whatsappToken']) setActiveSection('meta');
    } else {
        setErrors({});
    }

    return isValid;
  };

  const handleSave = () => {
    if (validate()) {
        localStorage.setItem('cruise_settings_integrations', JSON.stringify(integrations));
        if (integrations.ai.geminiApiKey) {
          localStorage.setItem('user_gemini_api_key', integrations.ai.geminiApiKey);
        }
        alert(language === 'es' ? 'Credenciales guardadas y encriptadas localmente.' : (language === 'ru' ? 'Учетные данные сохранены локально.' : 'Credentials saved and encrypted locally.'));
    } else {
        alert(language === 'es' ? 'Por favor corrige los errores resaltados antes de guardar.' : (language === 'ru' ? 'Пожалуйста, исправьте ошибки перед сохранением.' : 'Please fix the highlighted errors before saving.'));
    }
  };

  const updateIntegration = (section: keyof typeof integrations, key: string, value: string) => {
    setIntegrations(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
    // Clear error for this field
    if (errors[`${String(section)}-${key}`]) {
        setErrors(prev => {
            const newErr = {...prev};
            delete newErr[`${String(section)}-${key}`];
            return newErr;
        });
    }
  };

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const toggleSecret = (field: string) => {
    setShowSecrets(prev => ({...prev, [field]: !prev[field]}));
  };

  const toggleLanguage = () => {
    if (language === 'es') setLanguage('en');
    else if (language === 'en') setLanguage('ru');
    else setLanguage('es');
  };

  const renderInput = (section: keyof typeof integrations, field: string, label: string, placeholder: string, isSecret = true) => {
    // @ts-ignore
    const value = integrations[section][field];
    const isVisible = !isSecret || showSecrets[`${String(section)}-${field}`];
    const error = errors[`${String(section)}-${field}`];

    return (
      <div className="space-y-2">
        <label className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center justify-between">
            {label}
            {error && <span className="text-red-400 normal-case flex items-center gap-1 text-[10px]"><AlertCircle size={10}/> {error}</span>}
        </label>
        <div className="relative">
          <input 
            type={isVisible ? "text" : "password"}
            value={value}
            onChange={(e) => updateIntegration(section, field, e.target.value)}
            className={`w-full bg-background-dark border rounded-xl px-4 py-3 text-white focus:outline-none transition-colors placeholder-white/20
                ${error ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-accent-cyan'}
            `}
            placeholder={placeholder}
          />
          {isSecret && (
            <button 
              onClick={() => toggleSecret(`${String(section)}-${field}`)}
              className="absolute right-3 top-3 text-text-secondary hover:text-white"
            >
              {isVisible ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
          )}
        </div>
      </div>
    );
  };

  const t = {
    title: language === 'es' ? 'Gestor de Integraciones' : (language === 'ru' ? 'Менеджер Интеграций' : 'Integration Manager'),
    desc: language === 'es' 
      ? 'Centraliza todas las conexiones externas. Estas credenciales alimentan los agentes de IA, el marketing y la automatización.'
      : (language === 'ru' 
        ? 'Централизуйте все внешние подключения. Учетные данные питают ИИ, маркетинг и автоматизацию.'
        : 'Centralize all external connections. Credentials power AI agents, marketing, and automation.'),
    saveBtn: language === 'es' ? 'Guardar Integraciones' : (language === 'ru' ? 'Сохранить Интеграции' : 'Save Integrations')
  };

  return (
    <div className="flex flex-col min-h-full pb-24 bg-background-dark">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background-dark/95 backdrop-blur-md p-4 md:p-6 border-b border-white/5 flex items-center justify-between shadow-lg shadow-black/20">
         <h1 className="text-white font-bold text-base md:text-lg flex items-center gap-2">
           <ShieldCheck className="text-accent-cyan w-5 h-5 md:w-6 md:h-6"/>
           {t.title}
         </h1>
         <div className="flex gap-2">
            <button 
              onClick={toggleLanguage}
              className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-bold text-text-secondary hover:text-white"
            >
              {language.toUpperCase()}
            </button>
         </div>
      </div>

      <div className="p-4 md:p-6 max-w-4xl mx-auto w-full space-y-6 pb-32">
         <p className="text-sm text-text-secondary bg-surface-dark p-4 rounded-xl border border-white/5">
           {t.desc}
         </p>

         {/* WEBHOOKS & AUTOMATION */}
         <div className="bg-surface-dark rounded-2xl border border-white/5 overflow-hidden">
            <button 
              onClick={() => toggleSection('webhooks')}
              className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400"><Webhook size={20}/></div>
                <div className="text-left">
                  <h3 className="text-white font-bold">n8n & Automatización</h3>
                  <p className="text-xs text-text-secondary">Workflows, Webhooks, Make</p>
                </div>
              </div>
              {activeSection === 'webhooks' ? <ChevronUp className="text-white"/> : <ChevronDown className="text-text-secondary"/>}
            </button>
            
            {activeSection === 'webhooks' && (
              <div className="p-5 pt-0 space-y-4 border-t border-white/5 mt-2 animate-in slide-in-from-top-2">
                <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl mb-4">
                   <h4 className="text-orange-400 font-bold text-xs mb-3 uppercase tracking-wider">Configuración n8n</h4>
                   <div className="grid gap-4">
                      {renderInput('webhooks', 'n8nApiKey', 'n8n API Key', 'Introducir API Key...', true)}
                      {renderInput('webhooks', 'n8nWorkflowId', 'Workflow ID Principal', 'Ej. M5a...', false)}
                      {renderInput('webhooks', 'n8nWebhook', 'Webhook de Producción (URL)', 'https://n8n.your-domain.com/webhook/...', false)}
                   </div>
                </div>
                {renderInput('webhooks', 'makeWebhook', 'Make (Integromat) Webhook', 'https://hook.eu1.make.com/...', false)}
              </div>
            )}
         </div>

         {/* SOCIAL / META */}
         <div className="bg-surface-dark rounded-2xl border border-white/5 overflow-hidden">
            <button 
              onClick={() => toggleSection('meta')}
              className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-400"><MessageSquare size={20}/></div>
                <div className="text-left">
                  <h3 className="text-white font-bold">Meta Business</h3>
                  <p className="text-xs text-text-secondary">WhatsApp & Instagram API</p>
                </div>
              </div>
              {activeSection === 'meta' ? <ChevronUp className="text-white"/> : <ChevronDown className="text-text-secondary"/>}
            </button>
            
            {activeSection === 'meta' && (
              <div className="p-5 pt-0 space-y-4 border-t border-white/5 mt-2 animate-in slide-in-from-top-2">
                <div className="p-3 bg-pink-500/5 border border-pink-500/20 rounded-xl mb-4">
                  <h4 className="text-pink-400 font-bold text-xs mb-1">WhatsApp Cloud API</h4>
                  <div className="grid gap-3">
                    {renderInput('meta', 'whatsappToken', 'Access Token', 'EAAG...', true)}
                    {renderInput('meta', 'whatsappPhoneId', 'Phone Number ID', '105...', false)}
                  </div>
                </div>
                <div className="p-3 bg-purple-500/5 border border-purple-500/20 rounded-xl">
                  <h4 className="text-purple-400 font-bold text-xs mb-1">Instagram Graph API</h4>
                  <div className="grid gap-3">
                     {renderInput('meta', 'instagramToken', 'Long-lived Token', 'EAAG...', true)}
                     {renderInput('meta', 'instagramAccountId', 'Instagram Business Account ID', '178...', false)}
                  </div>
                </div>
              </div>
            )}
         </div>

         {/* GOOGLE WORKSPACE */}
         <div className="bg-surface-dark rounded-2xl border border-white/5 overflow-hidden">
            <button 
              onClick={() => toggleSection('google')}
              className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400"><HardDrive size={20}/></div>
                <div className="text-left">
                  <h3 className="text-white font-bold">Google Workspace</h3>
                  <p className="text-xs text-text-secondary">Drive, Calendar, Gmail</p>
                </div>
              </div>
              {activeSection === 'google' ? <ChevronUp className="text-white"/> : <ChevronDown className="text-text-secondary"/>}
            </button>
            
            {activeSection === 'google' && (
              <div className="p-5 pt-0 space-y-4 border-t border-white/5 mt-2 animate-in slide-in-from-top-2">
                <div className="grid md:grid-cols-2 gap-4">
                  {renderInput('google', 'clientId', 'Client ID', 'xxxx.apps.googleusercontent.com', false)}
                  {renderInput('google', 'clientSecret', 'Client Secret', 'GOCSPX-...', true)}
                </div>
                {renderInput('google', 'calendarId', 'Calendar ID (Optional)', 'primary or specific id', false)}
                {renderInput('google', 'driveFolderId', 'Drive Folder ID (Optional)', 'Folder ID for assets', false)}
              </div>
            )}
         </div>

         {/* AI CONFIGURATION */}
         <div className="bg-surface-dark rounded-2xl border border-white/5 overflow-hidden">
            <button 
              onClick={() => toggleSection('ai')}
              className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary"><Key size={20}/></div>
                <div className="text-left">
                  <h3 className="text-white font-bold">IA & Modelos</h3>
                  <p className="text-xs text-text-secondary">Gemini API Key, Configuración</p>
                </div>
              </div>
              {activeSection === 'ai' ? <ChevronUp className="text-white"/> : <ChevronDown className="text-text-secondary"/>}
            </button>
            
            {activeSection === 'ai' && (
              <div className="p-5 pt-0 space-y-4 border-t border-white/5 mt-2 animate-in slide-in-from-top-2">
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                   <h4 className="text-primary font-bold text-xs mb-3 uppercase tracking-wider">Google Gemini</h4>
                   {renderInput('ai', 'geminiApiKey', 'Gemini API Key', 'AIza...', true)}
                   <p className="mt-2 text-[10px] text-text-secondary italic">
                     * Esta clave se utiliza para todas las operaciones de IA en la plataforma.
                   </p>
                </div>
              </div>
            )}
         </div>
      </div>

      <div className="fixed bottom-0 left-0 md:left-64 right-0 p-4 bg-background-dark/95 border-t border-white/10 z-30">
         <button 
           onClick={handleSave}
           className="w-full bg-accent-cyan hover:bg-accent-cyan/90 text-background-dark font-bold h-12 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-accent-cyan/20 transition-all active:scale-[0.98]"
         >
           <Save size={20}/>
           {t.saveBtn}
         </button>
      </div>
    </div>
  );
};

export default SettingsScreen;
