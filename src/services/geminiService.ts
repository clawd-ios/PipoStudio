
import { GoogleGenAI, Modality, ThinkingLevel, Type } from "@google/genai";

const SYSTEM_CONTEXT = `
Contexto de Negocio: Experto en Marketing para Comercio Local, Bares, Restaurantes y Hostelería. 
Objetivo: Generar deseo de visita física, resaltar calidad del servicio, promociones irresistibles y atmósfera única.
Tono: Persuasivo, profesional, directo y orientado a la acción (Drive-to-Store).
`;

// Helper to ensure API Key selection is triggered if not already set.
const ensureApiKey = async () => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
  }
};

// Helper to get the appropriate API key
const getApiKey = (requiresPaid: boolean = false): string => {
  // Prioritize user-provided key from localStorage
  const userKey = typeof window !== 'undefined' ? localStorage.getItem('user_gemini_api_key') : null;
  if (userKey) return userKey;

  const selectedKey = process.env.API_KEY;
  const defaultKey = process.env.GEMINI_API_KEY;
  
  if (requiresPaid) {
    return selectedKey || defaultKey || '';
  }
  return defaultKey || selectedKey || '';
};

export const generateMarketingCopy = async (userPrompt: string, context: string, platform: string = 'email', useEmojis: boolean = true): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const emojiInstruction = useEmojis ? "Usa emojis comerciales." : "Sin emojis.";
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${SYSTEM_CONTEXT}\nTarea: Crea un copy para ${platform} sobre el negocio "${context}".\nTema: ${userPrompt}.\n${emojiInstruction}\nResponde SOLO con el copy final.`,
    });
    return response.text?.replace(/\*\*/g, '').trim() || "Error al generar.";
  } catch (error) {
    console.error(error);
    return "Error al generar copy.";
  }
};

export const generateImageAI = async (prompt: string, aspectRatio: string = "16:9", size: string = "1K"): Promise<string | null> => {
  try {
    await ensureApiKey();
    const ai = new GoogleGenAI({ apiKey: getApiKey(true) });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: `Professional commercial hospitality photography, 8k resolution, high dynamic range: ${prompt}` }]
      },
      config: { 
        imageConfig: { 
          aspectRatio: aspectRatio as any, 
          imageSize: size as any 
        } 
      }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error: any) {
    console.error(error);
    if (error?.message?.includes('403') || error?.message?.includes('Requested entity was not found.')) {
        await (window as any).aistudio.openSelectKey();
    }
    return null;
  }
};

export const editImageAI = async (imageBase64: string, instructions: string): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: 'image/png' } },
          { text: `Modify this business commercial image according to these instructions: ${instructions}. Keep the same style and lighting.` }
        ]
      }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const generateVideoAI = async (prompt: string, inputImageBase64?: string): Promise<string | null> => {
  try {
    await ensureApiKey();
    const apiKey = getApiKey(true);
    const ai = new GoogleGenAI({ apiKey });
    
    const videoParams: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Cinematic marketing shot for local business, hospitality sector, smooth camera: ${prompt}`,
      config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: '16:9' }
    };

    if (inputImageBase64) {
      const base64Data = inputImageBase64.includes(',') ? inputImageBase64.split(',')[1] : inputImageBase64;
      videoParams.image = { imageBytes: base64Data, mimeType: 'image/png' };
    }

    let operation = await ai.models.generateVideos(videoParams);
    
    while (!operation.done) {
      await new Promise(r => setTimeout(r, 10000));
      const aiPolling = new GoogleGenAI({ apiKey });
      operation = await aiPolling.operations.getVideosOperation({operation: operation});
    }

    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (uri) {
      return `${uri}&key=${apiKey}`;
    }
    return null;
  } catch (error: any) {
    console.error(error);
    if (error?.message?.includes('403') || error?.message?.includes('Requested entity was not found.')) {
        await (window as any).aistudio.openSelectKey();
    }
    return null;
  }
};

export const generateLandingPageHTML = async (campaign: any): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${SYSTEM_CONTEXT}\nCrea una Landing Page de una sola página (Single Page) moderna, responsiva y persuasiva para esta campaña:
      Nombre: ${campaign.name}
      Audiencia: ${campaign.audience}
      Copy: ${campaign.copyText}
      
      Usa Tailwind CSS (vía CDN) para el diseño. Incluye secciones de Hero, Características, Galería (usa placeholders de picsum.photos) y Contacto.
      Responde SOLO con el código HTML completo y funcional.`,
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "";
  }
};

export const generatePresentationHTML = async (topic: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${SYSTEM_CONTEXT}\nCrea una presentación profesional en HTML/Reveal.js para un negocio local sobre: "${topic}". Usa colores elegantes (oscuros y dorados). Responde SOLO con el código HTML completo.`,
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "";
  }
};

export const refinePrompt = async (prompt: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Convierte este prompt sencillo en uno profesional para marketing de hostelería: "${prompt}"`,
    });
    return response.text || prompt;
  } catch (error) {
    console.error(error);
    return prompt;
  }
};

export const suggestReply = async (history: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Como experto en atención al cliente para bares/restaurantes, sugiere la mejor respuesta para este chat: \n${history}`,
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "";
  }
};

export const analyzeData = async (metrics: any): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analiza estas métricas de un local y da un consejo de marketing directo corto: ${JSON.stringify(metrics)}`,
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "";
  }
};

export const editContentWithInstructions = async (content: string, instructions: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Edita este copy de marketing: "${content}"\nInstrucciones del cliente: "${instructions}"\nDevuelve el texto corregido.`,
    });
    return response.text || content;
  } catch (error) {
    console.error(error);
    return content;
  }
};

export const generateSpeechAI = async (text: string, voice: string = 'Kore'): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export const chatWithGemini = async (message: string, options: { useSearch?: boolean, useMaps?: boolean, useThinking?: boolean } = {}): Promise<{ text: string, sources?: any[] }> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const tools: any[] = [];
    if (options.useSearch) tools.push({ googleSearch: {} });
    if (options.useMaps) tools.push({ googleMaps: {} });

    const config: any = {
      systemInstruction: SYSTEM_CONTEXT,
      tools: tools.length > 0 ? tools : undefined,
    };

    if (options.useThinking) {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
    }

    const response = await ai.models.generateContent({
      model: options.useThinking ? 'gemini-3.1-pro-preview' : 'gemini-3-flash-preview',
      contents: message,
      config
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    return { text: response.text || "", sources };
  } catch (error) {
    console.error(error);
    return { text: "Error en la comunicación con la IA." };
  }
};

export const analyzeImage = async (imageBase64: string, prompt: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: 'image/png' } },
          { text: prompt }
        ]
      }
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "Error al analizar la imagen.";
  }
};

export const transcribeAudio = async (audioBase64: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const base64Data = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: 'audio/wav' } },
          { text: "Transcribe este audio exactamente." }
        ]
      }
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "Error al transcribir el audio.";
  }
};

export const getLiveSession = async (callbacks: any) => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  return ai.live.connect({
    model: "gemini-2.5-flash-native-audio-preview-09-2025",
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
      },
      systemInstruction: SYSTEM_CONTEXT + "\nEres Pipo, el asistente de voz inteligente para este comercio. Ayuda al usuario con sus dudas en tiempo real.",
    },
  });
};

