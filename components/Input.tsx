
import React, { useRef, useState } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...props }) => (
  <div className="flex flex-col gap-2 w-full">
    {label && <label className="text-sm font-medium text-slate-400">{label}</label>}
    <input 
      className={`bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all ${className}`}
      {...props}
    />
  </div>
);

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, className = '', ...props }) => (
  <div className="flex flex-col gap-2 w-full">
    {label && <label className="text-sm font-medium text-slate-400">{label}</label>}
    <textarea 
      className={`bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all min-h-[100px] resize-none ${className}`}
      {...props}
    />
  </div>
);

interface MediaUploadProps {
  label: string;
  value?: string;
  onChange: (base64?: string) => void;
  onStatusChange?: (status: string | null) => void;
}

export const MediaUpload: React.FC<MediaUploadProps> = ({ label, value, onChange, onStatusChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('video/')) {
      extractFrameFromVideo(file);
    } else {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const extractFrameFromVideo = (file: File) => {
    setIsExtracting(true);
    onStatusChange?.("🎞️ Extracting frame...");
    
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;

    video.onloadeddata = () => {
      // Seek to 1 second or half way to avoid black frames at start
      video.currentTime = Math.min(1, video.duration / 2);
    };

    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      onChange(dataUrl);
      setIsExtracting(false);
      onStatusChange?.(null);
      URL.revokeObjectURL(video.src);
    };

    video.onerror = () => {
      setIsExtracting(false);
      onStatusChange?.("❌ Video load failed");
    };
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-sm font-medium text-slate-400">{label}</label>
      <div 
        onClick={() => !isExtracting && fileInputRef.current?.click()}
        className={`relative h-32 bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-slate-500 transition-all overflow-hidden ${value ? 'border-red-500/50' : ''}`}
      >
        {isExtracting ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Processing Video</p>
          </div>
        ) : value ? (
          <>
            <img src={value} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="relative z-10 flex flex-col items-center gap-1 bg-black/60 p-2 rounded-lg backdrop-blur-sm">
              <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase">Media Ready</span>
              <button 
                onClick={(e) => { e.stopPropagation(); onChange(undefined); }}
                className="text-[10px] text-slate-300 underline hover:text-white"
              >
                Clear Selection
              </button>
            </div>
          </>
        ) : (
          <div className="text-center text-slate-500 p-4">
            <svg className="w-8 h-8 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <p className="text-xs">Drop image or video</p>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*,video/*"
          className="hidden"
        />
      </div>
    </div>
  );
};
