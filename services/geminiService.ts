
import { GoogleGenAI } from "@google/genai";
import { GenerationConfig, AIModel } from "../types";
import { STYLE_PROMPTS } from "../constants";

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const mapModelToGemini = (model?: AIModel): string => {
  switch (model) {
    case 'nanobanana':
      return 'gemini-2.5-flash-image';
    case 'gemini':
      return 'gemini-2.5-flash-image';
    case 'grok':
    case 'chatgpt':
    case 'perplexity':
      // For image generation, we map these aliases to the high-performance flash image model
      return 'gemini-2.5-flash-image';
    default:
      return 'gemini-2.5-flash-image';
  }
};

export const generateThumbnailImage = async (config: GenerationConfig): Promise<string> => {
  const ai = getAIClient();
  const styleDescriptor = STYLE_PROMPTS[config.style];
  const targetModel = mapModelToGemini(config.model);
  
  const textPrompt = `
    Create a professional high-impact YouTube thumbnail for a video titled: "${config.title}".
    ${config.description ? `Video context: "${config.description}".` : ''}
    The style should be: ${config.style}.
    Specific style requirements: ${styleDescriptor}.
    
    ${config.sourceImage ? 'IMPORTANT: Use the provided source image as the central subject. Remove its original backgrounds or text if necessary and transform it into a professional YouTube thumbnail with high-contrast text and vibrant backgrounds.' : 'Instructions:'}
    - Highly saturated and eye-catching.
    - Strong focal point with high contrast.
    - Professional lighting and high-quality rendering.
    - Optimized for CTR (Click-Through Rate).
    - Bright, vibrant, and optimized for small screens.
  `.trim();

  try {
    const parts: any[] = [{ text: textPrompt }];
    
    if (config.sourceImage) {
      const [header, data] = config.sourceImage.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
      parts.unshift({
        inlineData: {
          data: data,
          mimeType: mimeType
        }
      });
    }

    const response = await ai.models.generateContent({
      model: targetModel,
      contents: {
        parts: parts
      },
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const removeTextFromImage = async (base64Image: string): Promise<string> => {
  const ai = getAIClient();
  
  const [header, data] = base64Image.split(',');
  const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';

  const textPrompt = `
    TASK: REMOVE ALL TEXT OVERLAYS.
    Please identify all text, letters, watermarks, and graphic overlays in this image.
    Remove them completely and inpaint the background to look natural and clean as if the text was never there.
    Keep the subjects and lighting intact.
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: mimeType
            }
          },
          { text: textPrompt }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Could not process image cleaning");
  } catch (error) {
    console.error("Gemini Cleanup Error:", error);
    throw error;
  }
};
