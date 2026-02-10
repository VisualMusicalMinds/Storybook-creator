import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Story, ImageSize } from "../types";

// Helper to get fresh AI instance with current key
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStory = async (topic: string): Promise<Story> => {
  const ai = getAI();
  const prompt = `Write a short, engaging children's story about: ${topic}. 
  The text must be at a first-grade reading level using simple sight words and short sentences.
  It should have a title and exactly 4 pages.
  For each page, provide the story text and a detailed prompt for an illustrator to draw the scene.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          pages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                imagePrompt: { type: Type.STRING }
              },
              required: ["text", "imagePrompt"]
            }
          }
        },
        required: ["title", "pages"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No story generated");
  return JSON.parse(text) as Story;
};

export const generateIllustration = async (prompt: string, size: ImageSize): Promise<string> => {
  const ai = getAI();
  
  // Using gemini-3-pro-image-preview as requested
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        { text: `A cute, colorful, children's book illustration: ${prompt}` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
        imageSize: size
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const generateSpeech = async (text: string): Promise<AudioBuffer> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");

  // Decode audio
  const binaryString = atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
  
  try {
    // We need to decode the PCM data (which has no header)
    // The provided guidelines show a manual decode function `decodeAudioData` for raw PCM.
    
    // Let's implement the manual PCM decoding as per the guidelines.
    const dataInt16 = new Int16Array(bytes.buffer);
    const numChannels = 1;
    const sampleRate = 24000;
    const frameCount = dataInt16.length / numChannels;
    const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }

    return buffer;
  } finally {
    // Close the context to release resources
    await audioContext.close();
  }
};

export const chatWithBot = async (message: string, history: { role: string, parts: { text: string }[] }[]): Promise<string> => {
  const ai = getAI();
  // Using gemini-3-pro-preview for chat
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: {
      systemInstruction: "You are a friendly, enthusiastic storytelling companion for a child. Keep answers short, fun, and encouraging.",
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text || "I didn't catch that, can you say it again?";
};