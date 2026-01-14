
import React from 'react';
import { ThumbnailStyle } from './types';

export const STYLES: ThumbnailStyle[] = [
  'Gaming', 'Vlog', 'Tutorial', 'Finance', 'Cinematic', 'Clean & Minimal'
];

export const STYLE_PROMPTS: Record<ThumbnailStyle, string> = {
  'Gaming': 'Vibrant colors, aggressive neon lighting, dynamic action composition, motion blur, 4k gaming aesthetic, saturated.',
  'Vlog': 'Natural but bright lighting, shallow depth of field, high-end camera look, friendly and expressive atmosphere, authentic feel.',
  'Tutorial': 'Clean workspace, high contrast, focused composition, bright UI/UX elements, professional studio lighting, sharp details.',
  'Finance': 'Bold typography style, dark premium background with gold/green accents, serious but high-energy, wealth and success imagery.',
  'Cinematic': 'Anamorphic lens flares, dramatic shadows, epic scale, moody color grading, professional movie poster look.',
  'Clean & Minimal': 'Soft shadows, ample negative space, elegant pastel or monochrome palette, soft studio lighting, modern minimalist design.'
};
