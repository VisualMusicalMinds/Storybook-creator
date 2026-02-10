export interface StoryPage {
  text: string;
  imagePrompt: string;
}

export interface Story {
  title: string;
  pages: StoryPage[];
}

export enum ImageSize {
  SIZE_1K = "1K",
  SIZE_2K = "2K",
  SIZE_4K = "4K"
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// Extend Window interface for AI Studio
declare global {
  // AIStudio interface is likely already defined in the environment.
  // We do not redeclare hasSelectedApiKey/openSelectKey to avoid "Duplicate identifier" errors.

  interface Window {
    // We do not redeclare 'aistudio' here to avoid conflict with the existing global declaration.
    AudioContext: typeof AudioContext;
    webkitAudioContext: typeof AudioContext;
  }
}
