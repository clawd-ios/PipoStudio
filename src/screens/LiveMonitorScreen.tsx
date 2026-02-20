import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Activity, 
  MessageSquare, 
  Zap,
  Loader2,
  Sparkles,
  Headphones
} from 'lucide-react';
import { getLiveSession } from '../services/geminiService';

const LiveMonitorScreen: React.FC<{ language: string }> = ({ language }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcripts, setTranscripts] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioQueueRef = useRef<Int16Array[]>([]);
  const isPlayingRef = useRef(false);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      
      sessionRef.current = await getLiveSession({
        onopen: () => {
          setIsActive(true);
          setIsConnecting(false);
          
          // Setup audio capture
          sourceRef.current = audioContextRef.current!.createMediaStreamSource(stream);
          processorRef.current = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
          
          processorRef.current.onaudioprocess = (e) => {
            if (isMuted) return;
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmData = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
            }
            const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
            sessionRef.current.sendRealtimeInput({
              media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
            });
          };
          
          sourceRef.current.connect(processorRef.current);
          processorRef.current.connect(audioContextRef.current!.destination);
        },
        onmessage: async (message: any) => {
          if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
            const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
            const binaryString = atob(base64Audio);
            const pcmData = new Int16Array(binaryString.length / 2);
            for (let i = 0; i < pcmData.length; i++) {
              pcmData[i] = (binaryString.charCodeAt(i * 2) | (binaryString.charCodeAt(i * 2 + 1) << 8));
            }
            audioQueueRef.current.push(pcmData);
            if (!isPlayingRef.current) playNextChunk();
          }
          
          if (message.serverContent?.modelTurn?.parts?.[0]?.text) {
            const text = message.serverContent.modelTurn.parts[0].text;
            setTranscripts(prev => [...prev, { role: 'model', text }]);
          }

          if (message.serverContent?.interrupted) {
            audioQueueRef.current = [];
            isPlayingRef.current = false;
          }
        },
        onclose: () => stopSession(),
        onerror: (err: any) => {
          console.error(err);
          stopSession();
        }
      });
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
    }
  };

  const playNextChunk = () => {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }
    
    isPlayingRef.current = true;
    const pcmData = audioQueueRef.current.shift()!;
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 0x7FFF;
    }
    
    const buffer = audioContextRef.current!.createBuffer(1, floatData.length, 16000);
    buffer.getChannelData(0).set(floatData);
    const source = audioContextRef.current!.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current!.destination);
    source.onended = playNextChunk;
    source.start();
  };

  const stopSession = () => {
    setIsActive(false);
    setIsConnecting(false);
    if (sessionRef.current) sessionRef.current.close();
    if (processorRef.current) processorRef.current.disconnect();
    if (sourceRef.current) sourceRef.current.disconnect();
    if (audioContextRef.current) audioContextRef.current.close();
    sessionRef.current = null;
    audioContextRef.current = null;
    processorRef.current = null;
    sourceRef.current = null;
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-white text-3xl md:text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            <Activity className="text-primary animate-pulse" size={32} />
            Monitor en Vivo
          </h1>
          <p className="text-text-secondary mt-1 font-medium">Conversación en tiempo real con la IA de tu comercio.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={isActive ? stopSession : startSession}
            disabled={isConnecting}
            className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm flex items-center gap-3 transition-all shadow-2xl ${isActive ? 'bg-primary text-white shadow-primary/20' : 'bg-accent-cyan text-background-dark shadow-accent-cyan/20'}`}
          >
            {isConnecting ? <Loader2 size={20} className="animate-spin" /> : isActive ? <MicOff size={20} /> : <Mic size={20} />}
            {isActive ? 'Detener Sesión' : 'Iniciar Conversación'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Visualizer & Status */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl relative overflow-hidden">
            {isActive && (
              <div className="absolute inset-0 bg-primary/5 animate-pulse pointer-events-none" />
            )}
            
            <div className={`w-32 h-32 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${isActive ? 'border-primary bg-primary/10 scale-110 shadow-[0_0_50px_rgba(239,68,68,0.3)]' : 'border-white/10 bg-white/5'}`}>
              {isActive ? <Volume2 size={48} className="text-primary animate-bounce" /> : <Headphones size={48} className="text-white/20" />}
            </div>
            
            <div>
              <h3 className="text-white font-black text-xl uppercase italic tracking-tight">
                {isActive ? 'Escuchando...' : 'IA en Reposo'}
              </h3>
              <p className="text-xs text-text-secondary font-medium mt-2">
                {isActive ? 'Habla con Pipo sobre tu negocio.' : 'Haz clic en el botón para comenzar.'}
              </p>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-4 rounded-2xl border transition-all ${isMuted ? 'bg-primary/20 border-primary text-primary' : 'bg-white/5 border-white/10 text-white/50 hover:text-white'}`}
              >
                {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
              <button className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white/50 hover:text-white transition-all">
                <Volume2 size={20} />
              </button>
            </div>
          </div>

          <div className="bg-surface-dark p-6 rounded-[2.5rem] border border-white/5 space-y-4">
            <h4 className="text-white font-black uppercase italic tracking-tight text-sm flex items-center gap-2">
              <Zap className="text-accent-cyan" size={16} />
              Capacidades Activas
            </h4>
            <div className="space-y-3">
              {[
                { label: 'Voz a Voz (Baja Latencia)', status: 'Active' },
                { label: 'Contexto de Negocio', status: 'Loaded' },
                { label: 'Análisis de Sentimiento', status: 'Active' },
              ].map((cap, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{cap.label}</span>
                  <span className="text-[9px] font-black text-accent-green uppercase">{cap.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Transcript / Chat */}
        <div className="lg:col-span-2 bg-surface-dark rounded-[2.5rem] border border-white/5 flex flex-col shadow-2xl overflow-hidden min-h-[500px]">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
            <h3 className="text-white font-black uppercase italic tracking-tight flex items-center gap-2">
              <MessageSquare className="text-accent-cyan" size={18} />
              Transcripción en Tiempo Real
            </h3>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-accent-green animate-pulse' : 'bg-white/20'}`} />
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{isActive ? 'Live' : 'Offline'}</span>
            </div>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-hide">
            {transcripts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 space-y-4">
                <Sparkles size={48} />
                <p className="font-black uppercase tracking-[0.3em] text-xs">Inicia la sesión para ver la transcripción</p>
              </div>
            ) : (
              transcripts.map((t, i) => (
                <div key={i} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl ${t.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white/5 text-text-primary border border-white/5 rounded-tl-none'}`}>
                    <p className="text-sm font-medium leading-relaxed">{t.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMonitorScreen;
