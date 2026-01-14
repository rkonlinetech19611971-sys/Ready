
export type ThumbnailStyle = 'Gaming' | 'Vlog' | 'Tutorial' | 'Finance' | 'Cinematic' | 'Clean & Minimal';

export type AIModel = 'grok' | 'gemini' | 'chatgpt' | 'nanobanana' | 'perplexity';

export interface GenerationConfig {
  title: string;
  description: string;
  style: ThumbnailStyle;
  aspectRatio: "16:9" | "4:3" | "1:1";
  sourceImage?: string; // Base64 string
  model?: AIModel;
}

export interface GeneratedImage {
  url: string;
  promptUsed: string;
}
