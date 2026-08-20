import React, { useState, useRef, useEffect } from 'react';
import {
  Video,
  Upload,
  Play,
  Pause,
  Download,
  Sparkles,
  RefreshCw,
  Film,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  ArrowRight,
  Maximize2,
  RotateCcw
} from 'lucide-react';

// Preset field photos encoded as high-quality SVGs converted to data URLs for instantaneous loading and fallback
const PRESET_HEALTHCARE_PHOTOS = [
  {
    id: 'drone_delivery',
    title: 'Autonomous Medical Drone Delivery',
    aspect: '16:9',
    description: 'Medical supply drone carrying emergency cold-chain vaccine box approaching a rural Primary Health Centre.',
    prompt: 'Cinematic, hyper-realistic drone footage of an autonomous white medical delivery drone with red cross markings landing softly outside a sunny rural primary health centre with emergency medicine boxes in bright morning daylight',
    // Realistic SVG data URL representation
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%230f172a"/><circle cx="320" cy="180" r="140" fill="%230284c7" opacity="0.2"/><path d="M0 260 L640 260 L640 360 L0 360 Z" fill="%231e293b"/><rect x="220" y="160" width="200" height="100" rx="8" fill="%23334155"/><rect x="280" y="190" width="80" height="70" rx="4" fill="%23e2e8f0"/><path d="M310 215 L330 215 M320 205 L320 225" stroke="%23dc2626" stroke-width="6" stroke-linecap="round"/><ellipse cx="320" cy="110" rx="60" ry="15" fill="%2338bdf8" opacity="0.8"/><rect x="300" y="90" width="40" height="25" rx="6" fill="%23f8fafc"/><text x="320" y="320" fill="%2394a3b8" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">ArogyaGrid Rural PHC Drone Corridor</text></svg>'
  },
  {
    id: 'triage_ward',
    title: 'PHC Emergency Triage & Observation',
    aspect: '16:9',
    description: 'Active rural clinic triage room with nurses monitoring vitals and IV fluid administration.',
    prompt: 'Gentle cinematic motion inside an organized, modern rural healthcare clinic observation ward, nurses attending to patients, digital vitals monitors glowing softly, natural ambient lighting',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%23090d16"/><rect x="40" y="140" width="160" height="140" rx="8" fill="%231e293b"/><rect x="240" y="140" width="160" height="140" rx="8" fill="%231e293b"/><rect x="440" y="140" width="160" height="140" rx="8" fill="%231e293b"/><circle cx="120" cy="190" r="24" fill="%2338bdf8" opacity="0.4"/><circle cx="320" cy="190" r="24" fill="%2334d399" opacity="0.4"/><circle cx="520" cy="190" r="24" fill="%23f59e0b" opacity="0.4"/><path d="M40 80 L600 80" stroke="%23334155" stroke-width="2"/><text x="320" y="320" fill="%2394a3b8" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">Emergency Triage Ward - Telemetry Active</text></svg>'
  },
  {
    id: 'mobile_health_unit',
    title: 'Mobile Health Clinic Van (Portrait 9:16)',
    aspect: '9:16',
    description: 'Specialized 4x4 mobile health clinic van navigating rural terrain for doorstep outreach.',
    prompt: 'Cinematic portrait video of an all-terrain mobile clinic vehicle driving along a misty rural village road, equipped with solar panels and satellite telemetry antenna, high definition 4k',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="%230f172a"/><circle cx="180" cy="300" r="160" fill="%236366f1" opacity="0.15"/><rect x="60" y="320" width="240" height="150" rx="16" fill="%231e293b"/><rect x="80" y="350" width="70" height="50" rx="8" fill="%2338bdf8" opacity="0.7"/><rect x="170" y="350" width="110" height="50" rx="8" fill="%2394a3b8" opacity="0.5"/><circle cx="110" cy="480" r="28" fill="%23020617"/><circle cx="250" cy="480" r="28" fill="%23020617"/><text x="180" y="580" fill="%2394a3b8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">Mobile Health Outreach Unit</text></svg>'
  }
];

export const VeoVideoStudio: React.FC = () => {
  const [selectedPhoto, setSelectedPhoto] = useState<string>(PRESET_HEALTHCARE_PHOTOS[0].imageUrl);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [promptText, setPromptText] = useState<string>(PRESET_HEALTHCARE_PHOTOS[0].prompt);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  // Generation state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [operationName, setOperationName] = useState<string | null>(null);
  const [pollProgress, setPollProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [generatedVideoBlobUrl, setGeneratedVideoBlobUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<any>(null);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (generatedVideoBlobUrl) URL.revokeObjectURL(generatedVideoBlobUrl);
    };
  }, [generatedVideoBlobUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPEG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setSelectedPhoto(result);
      setUploadedFileName(file.name);
      setPromptText(`Cinematic, high-definition lifelike motion video animating ${file.name.replace(/\.[^/.]+$/, '')} in a modern medical operations context with gentle dynamic camera motion`);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (preset: typeof PRESET_HEALTHCARE_PHOTOS[0]) => {
    setSelectedPhoto(preset.imageUrl);
    setAspectRatio(preset.aspect as any);
    setPromptText(preset.prompt);
    setUploadedFileName(null);
  };

  const handleStartGeneration = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    setGeneratedVideoBlobUrl(null);
    setPollProgress(10);
    setStatusMessage('Initiating Veo 3.1 Fast video generation...');

    try {
      // Step 1: Start operation
      const startRes = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedPhoto,
          mimeType: 'image/jpeg',
          prompt: promptText,
          aspectRatio: aspectRatio
        })
      });

      if (!startRes.ok) {
        const errData = await startRes.json();
        throw new Error(errData.error || 'Failed to start video generation');
      }

      const { operationName: opName, model } = await startRes.json();
      setOperationName(opName);
      setStatusMessage(`Veo model (${model}) processing frames...`);
      setPollProgress(25);

      // Step 2: Poll operation status every 5 seconds
      let pollCount = 0;
      pollIntervalRef.current = setInterval(async () => {
        pollCount++;
        setPollProgress((prev) => Math.min(prev + 8, 90));

        if (pollCount % 2 === 0) {
          setStatusMessage(`Rendering spatio-temporal diffusion layers (${pollCount * 5}s elapsed)...`);
        }

        try {
          const statusRes = await fetch('/api/video-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName: opName })
          });

          if (!statusRes.ok) return;

          const statusData = await statusRes.json();

          if (statusData.done) {
            clearInterval(pollIntervalRef.current);
            if (statusData.error) {
              throw new Error(statusData.error?.message || 'Veo video generation failed');
            }

            setPollProgress(95);
            setStatusMessage('Finalizing MP4 video encoding and downloading stream...');

            // Step 3: Download video stream
            const downloadRes = await fetch('/api/video-download', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ operationName: opName })
            });

            if (!downloadRes.ok) {
              throw new Error('Failed to retrieve finalized video stream');
            }

            const videoBlob = await downloadRes.blob();
            const blobUrl = URL.createObjectURL(videoBlob);
            setGeneratedVideoBlobUrl(blobUrl);
            setPollProgress(100);
            setStatusMessage('Video generation completed successfully!');
            setIsGenerating(false);
          }
        } catch (err: any) {
          clearInterval(pollIntervalRef.current);
          setGenerationError(err.message || 'Error occurred during video polling');
          setIsGenerating(false);
        }
      }, 5000);
    } catch (err: any) {
      setGenerationError(err.message || 'Failed to start video generation');
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Film className="w-3.5 h-3.5" />
              <span>Veo Video Generation Engine (veo-3.1-fast-generate-preview)</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
              <Video className="w-7 h-7 text-purple-400" />
              <span>Image-to-Video Visual Simulation Studio</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-3xl">
              Animate tactical field photos, emergency clinic triage rooms, and drone delivery corridors into ultra-realistic high-definition video simulations using Google Veo 3.1.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2 rounded-xl text-right">
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Veo Model</div>
              <div className="text-xs font-bold text-purple-400">veo-3.1-fast-generate-preview</div>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Upload className="w-4 h-4 text-purple-400" />
              <span>1. Choose Source Photo & Aspect Ratio</span>
            </h2>

            {/* Presets vs Upload */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-slate-400">Tactical Healthcare Presets:</div>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_HEALTHCARE_PHOTOS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2 rounded-xl border text-left text-[11px] transition-all flex flex-col items-center text-center ${
                      selectedPhoto === preset.imageUrl
                        ? 'border-purple-500 bg-purple-950/30 text-purple-200 shadow-md'
                        : 'border-slate-800 bg-slate-950/60 hover:bg-slate-950 text-slate-400'
                    }`}
                  >
                    <div className="w-full h-12 rounded-lg bg-slate-800 mb-1.5 flex items-center justify-center overflow-hidden border border-slate-700">
                      <img src={preset.imageUrl} alt={preset.title} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-semibold line-clamp-1">{preset.title}</span>
                    <span className="text-[9px] text-slate-500 uppercase">{preset.aspect}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Upload Button */}
            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-3 bg-slate-950 hover:bg-slate-900 border border-dashed border-slate-700 hover:border-purple-500/60 rounded-xl text-xs text-slate-300 font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4 text-purple-400" />
                <span>{uploadedFileName ? `Uploaded: ${uploadedFileName}` : 'Upload Custom Image (PNG / JPEG)'}</span>
              </button>
            </div>

            {/* Aspect Ratio Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Output Video Aspect Ratio
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAspectRatio('16:9')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    aspectRatio === '16:9'
                      ? 'border-purple-500 bg-purple-500/20 text-purple-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>16:9 (Landscape)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio('9:16')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    aspectRatio === '9:16'
                      ? 'border-purple-500 bg-purple-500/20 text-purple-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>9:16 (Portrait)</span>
                </button>
              </div>
            </div>

            {/* Prompt Customization */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Motion Direction & Video Prompt
              </label>
              <textarea
                rows={3}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="Describe camera motion, ambient lighting, and action dynamics..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-400 transition-colors resize-none"
              />
            </div>

            {/* Generate Action Button */}
            <button
              onClick={handleStartGeneration}
              disabled={isGenerating || !selectedPhoto}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-600/30 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating Veo Video Simulation...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Animate Image into Video (Veo 3.1)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Output Video Player / Canvas */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl h-full flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <Film className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Veo Video Playback & Render View</h3>
                  <p className="text-[11px] text-slate-400">Aspect Ratio: {aspectRatio} • 720p HD</p>
                </div>
              </div>

              {generatedVideoBlobUrl && (
                <a
                  href={generatedVideoBlobUrl}
                  download="arogya-veo-simulation.mp4"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download MP4</span>
                </a>
              )}
            </div>

            {/* Center Visual Area */}
            <div className="flex-1 flex flex-col items-center justify-center">
              {isGenerating ? (
                <div className="w-full max-w-md p-6 bg-slate-950/80 border border-slate-800 rounded-2xl text-center space-y-4 shadow-xl">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="w-16 h-16 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
                    <Film className="w-6 h-6 text-purple-400 absolute inset-0 m-auto" />
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-100">{statusMessage}</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Veo 3.1 utilizes diffusion transformer architecture to generate temporal video frames.
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all duration-500 rounded-full"
                      style={{ width: `${pollProgress}%` }}
                    ></div>
                  </div>

                  <div className="text-[11px] text-slate-500 font-mono">
                    Progress: {pollProgress}% • Model: veo-3.1-fast-generate-preview
                  </div>
                </div>
              ) : generatedVideoBlobUrl ? (
                <div className="w-full space-y-3">
                  <div
                    className={`mx-auto rounded-xl overflow-hidden border border-slate-800 bg-black shadow-2xl flex items-center justify-center ${
                      aspectRatio === '9:16' ? 'max-w-[280px] aspect-[9/16]' : 'w-full aspect-video'
                    }`}
                  >
                    <video
                      src={generatedVideoBlobUrl}
                      controls
                      autoPlay
                      loop
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Video rendered successfully via Veo 3.1 Fast</span>
                    </span>
                    <span>Format: H.264 MP4</span>
                  </div>
                </div>
              ) : generationError ? (
                <div className="w-full max-w-md p-6 bg-rose-950/30 border border-rose-800/50 rounded-2xl text-center space-y-3">
                  <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
                  <div className="text-sm font-bold text-rose-200">Video Generation Notice</div>
                  <p className="text-xs text-rose-300 leading-relaxed">{generationError}</p>
                  <button
                    onClick={handleStartGeneration}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl transition-colors"
                  >
                    Retry Generation
                  </button>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center space-y-4 text-center">
                  <div
                    className={`rounded-xl border border-slate-800 bg-slate-950 p-2 overflow-hidden flex items-center justify-center shadow-inner ${
                      aspectRatio === '9:16' ? 'max-w-[200px] aspect-[9/16]' : 'max-w-md aspect-video'
                    }`}
                  >
                    <img
                      src={selectedPhoto}
                      alt="Source Input Preview"
                      className="w-full h-full object-cover rounded-lg opacity-80"
                    />
                  </div>
                  <div className="text-xs text-slate-400 max-w-sm">
                    Source image ready for animation. Click <strong className="text-purple-400">"Animate Image into Video"</strong> to start Veo 3.1 video generation.
                  </div>
                </div>
              )}
            </div>

            {/* Footer note */}
            <div className="border-t border-slate-800 pt-4 mt-4 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Supports landscape (16:9) and portrait (9:16) aspect ratios.</span>
              <span className="font-mono text-purple-400">Veo 3.1 Fast</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
