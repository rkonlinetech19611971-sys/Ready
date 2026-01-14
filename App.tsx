
import React, { useState, useCallback } from 'react';
import { Input, TextArea, MediaUpload } from './components/Input';
import { Button } from './components/Button';
import { STYLES } from './constants';
import { GenerationConfig, AIModel } from './types';
import { generateThumbnailImage, removeTextFromImage } from './services/geminiService';

const App: React.FC = () => {
  const [config, setConfig] = useState<GenerationConfig>({
    title: '',
    description: '',
    style: 'Gaming',
    aspectRatio: '16:9',
    sourceImage: undefined,
    model: 'gemini'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState('Stirring pixels...');

  const loadingMessages = [
    "Analyzing video title...",
    "Dreaming up high-contrast backgrounds...",
    "Painting vibrant highlights...",
    "Perfecting composition...",
    "Optimizing for CTR..."
  ];

  const cleanMessages = [
    "🧹 Erasing text layers...",
    "🧹 Reconstructing background...",
    "🧹 Polishing canvas...",
    "🧹 Finalizing clean image..."
  ];

  const handleGenerate = useCallback(async () => {
    if (!config.title) {
      setError("Please enter a video title");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResultImage(null);

    let msgIndex = 0;
    const interval = setInterval(() => {
      setLoadingMsg(loadingMessages[msgIndex % loadingMessages.length]);
      msgIndex++;
    }, 2500);

    try {
      const imageUrl = await generateThumbnailImage(config);
      setResultImage(imageUrl);
      setStatusMsg("✅ Thumbnail Ready");
    } catch (err: any) {
      setError(err.message || "Failed to generate thumbnail.");
    } finally {
      setIsGenerating(false);
      clearInterval(interval);
    }
  }, [config]);

  const handleRemoveText = useCallback(async () => {
    if (!config.sourceImage) {
      setError("Please upload an image first.");
      return;
    }

    setIsCleaning(true);
    setError(null);
    setResultImage(null);
    setStatusMsg("🧹 Scrubbing...");

    let msgIndex = 0;
    const interval = setInterval(() => {
      setLoadingMsg(cleanMessages[msgIndex % cleanMessages.length]);
      msgIndex++;
    }, 2000);

    try {
      const cleanedUrl = await removeTextFromImage(config.sourceImage);
      setResultImage(cleanedUrl);
      // Automatically use the cleaned image as the next source
      setConfig(prev => ({ ...prev, sourceImage: cleanedUrl }));
      setStatusMsg("✨ Text removed! Ready for generation.");
    } catch (err: any) {
      setError(err.message || "Text removal failed.");
      setStatusMsg(null);
    } finally {
      setIsCleaning(false);
      clearInterval(interval);
    }
  }, [config.sourceImage]);

  const downloadImage = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `thumbmaster-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-16">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-block bg-red-600/10 text-red-500 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4">
          Next-Gen Thumbnail Studio
        </div>
        <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight">
          Thumb<span className="text-red-600 underline decoration-red-600/30">Master</span> AI
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          One-click cleanup and professional generation. Extract frames from video or upload images to start.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Control Panel */}
        <div className="lg:col-span-5 bg-slate-900/50 p-6 md:p-8 rounded-3xl border border-slate-800 backdrop-blur-sm">
          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-400">AI Engine</label>
              <select 
                value={config.model}
                onChange={(e) => setConfig({...config, model: e.target.value as AIModel})}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all cursor-pointer"
              >
                <option value="grok">🤖 Grok AI (Free)</option>
                <option value="gemini">🧠 Gemini AI (Free)</option>
                <option value="chatgpt">💬 ChatGPT (Free)</option>
                <option value="nanobanana">🍌 Nano Banana AI</option>
                <option value="perplexity">🔍 Perplexity AI</option>
              </select>
            </div>

            <Input 
              label="Video Title" 
              placeholder="e.g. 10 INSANE Life Hacks" 
              value={config.title}
              onChange={(e) => setConfig({...config, title: e.target.value})}
            />
            
            <TextArea 
              label="Description (AI Context)" 
              placeholder="Briefly describe your video topic..."
              value={config.description}
              onChange={(e) => setConfig({...config, description: e.target.value})}
            />

            <div className="space-y-4">
              <MediaUpload 
                label="Source Media"
                value={config.sourceImage}
                onChange={(data) => {
                  setConfig({...config, sourceImage: data});
                  setResultImage(null);
                  setStatusMsg(null);
                }}
                onStatusChange={setStatusMsg}
              />
              
              {config.sourceImage && (
                <div className="flex flex-col gap-2">
                  <Button 
                    variant="secondary" 
                    className="w-full h-10 text-xs font-bold uppercase tracking-wider" 
                    onClick={handleRemoveText}
                    isLoading={isCleaning}
                    disabled={isGenerating}
                  >
                    🧹 Remove Text from Media
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">Design Style</label>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setConfig({...config, style})}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
                      config.style === style 
                      ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/20' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-500/50 p-4 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <Button 
              className="w-full h-14 text-lg font-bold" 
              onClick={handleGenerate} 
              isLoading={isGenerating}
              disabled={isCleaning}
            >
              Generate Design
            </Button>
          </div>
        </div>

        {/* Studio Preview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative aspect-video bg-slate-900 rounded-3xl border-2 border-slate-800 overflow-hidden flex items-center justify-center shadow-2xl group">
            {resultImage ? (
              <img 
                src={resultImage} 
                alt="AI Result" 
                className="w-full h-full object-cover animate-in fade-in zoom-in duration-500" 
              />
            ) : (isGenerating || isCleaning) ? (
              <div className="text-center p-8">
                <div className="mb-6 flex justify-center">
                  <div className="w-14 h-14 border-4 border-red-600 border-t-transparent rounded-full animate-spin shadow-lg"></div>
                </div>
                <p className="text-2xl font-black text-white mb-2">{loadingMsg}</p>
                <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Neural Processing Active</p>
              </div>
            ) : (
              <div className="text-center p-12 text-slate-700">
                <div className="w-20 h-20 mx-auto mb-4 border-4 border-slate-800/50 rounded-full flex items-center justify-center">
                   <svg className="w-8 h-8 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 002-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xs font-black tracking-[0.2em] uppercase opacity-30">Studio Preview Area</h3>
              </div>
            )}

            {statusMsg && !isCleaning && !isGenerating && (
              <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                {statusMsg}
              </div>
            )}
          </div>

          {resultImage && (
            <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 flex flex-col sm:flex-row gap-6 justify-between items-center animate-in slide-in-from-bottom-6">
              <div className="flex items-center gap-4">
                 <div className="bg-green-500/10 p-3 rounded-2xl">
                    <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                 </div>
                 <div>
                    <h4 className="font-bold text-white text-lg">Export Ready</h4>
                    <p className="text-xs text-slate-400">High-definition PNG optimized for all platforms</p>
                 </div>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button variant="secondary" onClick={() => {setResultImage(null); setStatusMsg(null);}} className="flex-1 sm:flex-none">
                  Reset
                </Button>
                <Button onClick={downloadImage} className="flex-1 sm:flex-none px-8">
                  Save Image
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900/20 p-5 rounded-2xl border border-slate-800/50">
               <span className="text-red-500 font-black text-xs block mb-2 tracking-widest uppercase">Smart Clean</span>
               <p className="text-xs text-slate-500 leading-relaxed">Instantly erase distracting text and logos from any image to create a clean base for your design.</p>
             </div>
             <div className="bg-slate-900/20 p-5 rounded-2xl border border-slate-800/50">
               <span className="text-red-500 font-black text-xs block mb-2 tracking-widest uppercase">Video Ready</span>
               <p className="text-xs text-slate-500 leading-relaxed">Upload your video directly. We'll find the perfect frame to use as the foundation for your thumbnail.</p>
             </div>
          </div>
        </div>
      </div>

      <footer className="mt-24 pt-8 border-t border-slate-800 text-center text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
        <p>ThumbMaster Studio • Neural Design Core • Gemini 2.5</p>
      </footer>
    </div>
  );
};

export default App;
