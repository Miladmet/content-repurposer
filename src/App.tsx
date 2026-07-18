import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, FileText, Settings, ArrowRight, RefreshCw, Copy, Check, 
  Download, Upload, Mail, Play, AlertCircle, Calendar, FileDown,
  Mic, Square, Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { UserSettings, RepurposingJob, ContentPiece, PlatformKey } from './types';
import { PLATFORM_CONFIGS, ContentAnalyzer, AIContentGenerator, OutputFormatter } from './utils/api';
import { SettingsPanel } from './components/SettingsPanel';
import { PlatformPreview } from './components/PlatformPreview';

const TwitterIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedinIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const DEFAULT_SETTINGS: UserSettings = {
  openaiApiKey: '',
  geminiApiKey: '',
  selectedModel: 'gpt-4o-mini',
  defaultCta: '',
  defaultHashtags: ''
};

const DEMO_POST = `The biggest mistake I see new entrepreneurs make is trying to build the perfect product before talking to customers. I spent 6 months and $15,000 building a feature-rich SaaS that nobody wanted.

The lesson? Start with a landing page and a Stripe link. If 10 people pay before you write a line of code, you have a business. If zero people pay, you just saved yourself 6 months.

The market doesn't care about your vision — it cares about its own problems. Solve one painful problem for one specific person. Everything else is noise.`;

export default function App() {
  // Navigation State
  const [appState, setAppState] = useState<'input' | 'generating' | 'dashboard'>('input');
  
  // Input Data State
  const [inputText, setInputText] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformKey[]>(['twitter', 'linkedin']);
  const [uploadedFileName, setUploadedFileName] = useState('');
  
  // Settings & Configuration
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);

  // Result State
  const [job, setJob] = useState<RepurposingJob | null>(null);
  const [activePlatform, setActivePlatform] = useState<PlatformKey>('twitter');
  const [activePieceIdx, setActivePieceIdx] = useState(0);
  const [editingContent, setEditingContent] = useState('');

  // UI States
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isRegeneratingSingle, setIsRegeneratingSingle] = useState(false);
  const [customRefinePrompt, setCustomRefinePrompt] = useState('');
  const [showRefineInput, setShowRefineInput] = useState(false);
  
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAudioFile, setIsAudioFile] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState('');
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  // Clean up recording timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);
  
  // Loading Simulation States
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStep, setLoadingStep] = useState('');
  const [loadingTimeline, setLoadingTimeline] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('repurpose_engine_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  // Save settings to localStorage
  const handleSaveSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('repurpose_engine_settings', JSON.stringify(newSettings));
  };

  // Stats calculation
  const getStats = () => {
    if (!inputText) return { words: 0, sentences: 0, time: 0 };
    const analyzer = new ContentAnalyzer(inputText);
    const stats = analyzer.getStats();
    return {
      words: stats.word_count,
      sentences: stats.sentence_count,
      time: stats.reading_time_min
    };
  };

  const stats = getStats();

  const handleDemoLoad = () => {
    setInputText(DEMO_POST.trim());
    setSourceTitle("Why You Should Sell Before You Build");
    setSourceUrl("https://myblog.com/validation-guide");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setTranscriptionError('');

    if (!sourceTitle) {
      setSourceTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ").replace(/\b\w/g, c => c.toUpperCase()));
    }

    const isAudio = file.type.startsWith('audio/') || 
                    file.type.startsWith('video/') || 
                    /\.(mp3|wav|m4a|webm|mp4|ogg|flac|mpeg|mpga)$/i.test(file.name);

    if (isAudio) {
      setIsAudioFile(true);
      setUploadedFile(file);
      if (file.size > 25 * 1024 * 1024) {
        setTranscriptionError("File size exceeds 25MB limit. Please upload a smaller file.");
      }
    } else {
      setIsAudioFile(false);
      setUploadedFile(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setInputText(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleTranscribeAudio = async () => {
    if (!uploadedFile) return;
    setIsTranscribing(true);
    setTranscriptionError('');

    try {
      const generator = new AIContentGenerator(settings);
      const text = await generator.transcribeAudio(uploadedFile);
      
      setInputText(text);
      setIsAudioFile(false);
      setUploadedFile(null);
      triggerConfetti();
    } catch (err: any) {
      console.error(err);
      setTranscriptionError(err.message || "Failed to transcribe audio. Ensure OpenAI API Key is configured.");
    } finally {
      setIsTranscribing(false);
    }
  };

  const formatTime = (secs: number): string => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      setTranscriptionError('');
      audioChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const recordedFile = new File([audioBlob], `Voice_Recording_${new Date().toISOString()}.webm`, { type: 'audio/webm' });
        
        setUploadedFile(recordedFile);
        setIsAudioFile(true);
        setUploadedFileName(`Voice Recording (${formatTime(recordingTime)})`);
        if (!sourceTitle) {
          setSourceTitle("Voice Dictation Ideas");
        }
        setIsRecording(false);
        setRecordingTime(0);
      };

      recorder.start(250);
      setIsRecording(true);
      setRecordingTime(0);

      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 300) {
            stopRecording();
            return 300;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err: any) {
      console.error("Microphone access failed", err);
      alert("Could not access microphone. Ensure permissions are allowed.");
    }
  };

  const stopRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current) {
      if (mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      mediaRecorderRef.current.onstop = () => {
        const stream = mediaRecorderRef.current?.stream;
        stream?.getTracks().forEach(track => track.stop());
        
        setIsRecording(false);
        setRecordingTime(0);
        setUploadedFile(null);
        setIsAudioFile(false);
        setUploadedFileName('');
      };
    } else {
      setIsRecording(false);
      setRecordingTime(0);
    }
  };

  const togglePlatform = (platform: PlatformKey) => {
    if (selectedPlatforms.includes(platform)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, platform]);
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#8b5cf6', '#d946ef', '#6366f1']
    });
  };

  // Execute Core Repurposing Generation
  const handleGenerate = async () => {
    if (!inputText) return;
    
    setAppState('generating');
    setLoadingProgress(5);
    setLoadingStep('Initializing content parser...');
    setLoadingTimeline(['Analyzing source content structural nodes...']);

    // Step-by-step fake/real delayed setup for UI immersion
    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    
    await wait(800);
    setLoadingProgress(25);
    setLoadingStep('Extracting key semantic insights...');
    setLoadingTimeline(prev => [...prev, 'Extracted key point: "Sell validation before code"', 'Found primary hook candidates']);
    
    await wait(800);
    setLoadingProgress(55);
    setLoadingStep('Mapping assets to target formats...');
    setLoadingTimeline(prev => [...prev, `Building platform vectors for [${selectedPlatforms.join(', ').toUpperCase()}]`]);

    try {
      const analyzer = new ContentAnalyzer(inputText);
      const generator = new AIContentGenerator(settings);
      const title = sourceTitle || "Untitled Content Asset";

      const allPieces: ContentPiece[] = [];

      // Run calls in parallel for speed!
      const generationPromises = selectedPlatforms.map(async (platform) => {
        const pieces = await generator.generateForPlatform(platform, analyzer, title);
        return pieces;
      });

      setLoadingProgress(75);
      setLoadingStep('Running LLM social multiplication...');
      
      const results = await Promise.all(generationPromises);
      results.forEach(pieces => allPieces.push(...pieces));

      await wait(600);
      setLoadingProgress(95);
      setLoadingStep('Polishing content outputs...');

      const newJob: RepurposingJob = {
        source_title: title,
        source_url: sourceUrl || undefined,
        source_type: "custom",
        created_at: new Date().toISOString(),
        pieces: allPieces
      };

      setJob(newJob);
      
      // Auto select first platform and piece
      const firstPlatform = selectedPlatforms[0];
      setActivePlatform(firstPlatform);
      const platformPieces = allPieces.filter(p => p.platform === firstPlatform);
      setActivePieceIdx(0);
      setEditingContent(platformPieces[0]?.content || '');

      setLoadingProgress(100);
      setLoadingStep('Generations compiled!');
      await wait(400);

      setAppState('dashboard');
      triggerConfetti();

    } catch (err: any) {
      console.error(err);
      alert(`Repurposing engine failed: ${err.message || 'Unknown error'}. Sticking to template fallback.`);
      setAppState('input');
    }
  };

  // Handle single piece regeneration
  const handleRegeneratePiece = async () => {
    if (!job) return;
    setIsRegeneratingSingle(true);

    try {
      const currentPiece = getPlatformPieces()[activePieceIdx];
      const hasKeys = settings.openaiApiKey || settings.geminiApiKey;
      let newText = "";

      if (hasKeys) {
        const generator = new AIContentGenerator(settings);
        
        let prompt = `Platform: ${currentPiece.platform}
Format Type: ${currentPiece.format_type}
Original content:
${currentPiece.content}

Make the following changes: ${customRefinePrompt || 'Rewrite this to make it more engaging, punchy, and highlight the core advice.'}
Return ONLY the revised post text. Do not add metadata or notes.`;
        
        // Call OpenAI or Gemini directly
        if (settings.openaiApiKey) {
          newText = await generator['callOpenAI'](prompt, 1000);
        } else if (settings.geminiApiKey) {
          newText = await generator['callGemini'](prompt, 1000);
        }
      } else {
        // Simple client mock edit
        await new Promise(resolve => setTimeout(resolve, 1000));
        newText = `${currentPiece.content}\n\n[REVISED PROMPT: ${customRefinePrompt || 'Punchier Style'} applied!]\nConsistency wins! 🔥`;
      }

      // Update piece content in job
      const updatedPieces = job.pieces.map(p => {
        if (p.platform === currentPiece.platform && p.format_type === currentPiece.format_type) {
          return { ...p, content: newText };
        }
        return p;
      });

      const updatedJob = { ...job, pieces: updatedPieces };
      setJob(updatedJob);
      setEditingContent(newText);
      setCustomRefinePrompt('');
      setShowRefineInput(false);
      triggerConfetti();

    } catch (e: any) {
      alert(`Refinement failed: ${e.message}`);
    } finally {
      setIsRegeneratingSingle(false);
    }
  };

  const getPlatformPieces = () => {
    if (!job) return [];
    return job.pieces.filter(p => p.platform === activePlatform);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editingContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Update specific content piece directly from textarea edits
  const handleContentEdit = (newText: string) => {
    setEditingContent(newText);
    if (!job) return;

    const currentPiece = getPlatformPieces()[activePieceIdx];
    const updatedPieces = job.pieces.map(p => {
      if (p.platform === currentPiece.platform && p.format_type === currentPiece.format_type) {
        return { ...p, content: newText };
      }
      return p;
    });
    setJob({ ...job, pieces: updatedPieces });
  };

  const handleExport = (format: 'markdown' | 'csv' | 'buffer') => {
    if (!job) return;
    let data = '';
    let mimeType = 'text/plain';
    let fileExt = 'txt';

    if (format === 'markdown') {
      data = OutputFormatter.toMarkdown(job);
      mimeType = 'text/markdown';
      fileExt = 'md';
    } else if (format === 'csv') {
      data = OutputFormatter.toCSV(job);
      mimeType = 'text/csv';
      fileExt = 'csv';
    } else if (format === 'buffer') {
      data = OutputFormatter.toBufferSchedule(job);
      mimeType = 'text/markdown';
      fileExt = 'md';
    }

    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${job.source_title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_repurposed.${fileExt}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  // Reset job to start fresh
  const handleReset = () => {
    setJob(null);
    setAppState('input');
    setUploadedFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* HEADER NAVBAR */}
      <header className="glass-panel" style={{
        margin: '16px 20px',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(15, 10, 30, 0.45)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-heavy)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={handleReset}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-pink))',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles size={20} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', color: 'white', fontWeight: 800 }}>
              Antigravity <span className="text-gradient-purple">Multiply</span>
            </h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Content Repurposing Suite</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {appState === 'dashboard' && (
            <button className="btn btn-secondary" onClick={handleReset}>
              Start Over
            </button>
          )}
          <button 
            className="btn btn-secondary btn-icon" 
            onClick={() => setShowSettings(true)}
            data-tooltip="Configure API Keys & Rules"
          >
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* CORE PAGES ROUTER */}
      <main style={{ flex: 1, padding: '0 20px 40px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        
        {/* INPUT STATE PAGE */}
        {appState === 'input' && (
          <div className="animate-slide-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Top Intro Section */}
            <div style={{ textAlign: 'center', padding: '20px 0 10px' }}>
              <h2 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: '10px' }}>
                One Asset. <span className="text-gradient-purple">Infinite Reach.</span>
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.5 }}>
                Paste a blog post, video transcript, or document. Instantly generate platform-native social content optimized for growth.
              </p>
            </div>

            <div className="main-layout">
              {/* Left Column: Settings & Configs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Platform Selector Card */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '1rem', color: 'white', marginBottom: '16px' }}>Target Platforms</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {Object.entries(PLATFORM_CONFIGS).map(([key, config]) => {
                      const isSelected = selectedPlatforms.includes(key as PlatformKey);
                      const isTwitter = key === 'twitter';
                      const isLinkedin = key === 'linkedin';
                      const isTiktok = key === 'tiktok';
                      const isInstagram = key === 'instagram';
                      const isYoutube = key === 'youtube_shorts';
                      const isNewsletter = key === 'newsletter';

                      return (
                        <div 
                          key={key} 
                          onClick={() => togglePlatform(key as PlatformKey)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            background: isSelected ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.15)',
                            border: isSelected 
                              ? `1px solid ${config.color}` 
                              : '1px solid var(--border-glass)',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: isSelected ? config.color : 'rgba(255,255,255,0.05)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s'
                            }}>
                              {isTwitter && <TwitterIcon size={16} color="white" />}
                              {isLinkedin && <LinkedinIcon size={16} color="white" />}
                              {isTiktok && <Play size={16} color="white" fill="white" />}
                              {isInstagram && <InstagramIcon size={16} color="white" />}
                              {isYoutube && <AlertCircle size={16} color="white" />}
                              {isNewsletter && <Mail size={16} color="white" />}
                            </div>
                            <div>
                              <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'white' }}>{config.name}</h4>
                              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{config.format}</p>
                            </div>
                          </div>
                          <div style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            border: '2px solid var(--border-glass-bright)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: isSelected ? config.color : 'transparent',
                            borderColor: isSelected ? config.color : 'var(--border-glass-bright)',
                            transition: 'all 0.2s'
                          }}>
                            {isSelected && <Check size={10} color="white" strokeWidth={3} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Integration Status Card */}
                <div className="glass-panel" style={{ padding: '20px', background: 'rgba(139, 92, 246, 0.04)' }}>
                  <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Engine Pipeline:</span>
                    <span style={{ 
                      fontSize: '0.8rem', 
                      color: settings.openaiApiKey || settings.geminiApiKey ? '#10B981' : '#F59E0B',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      {settings.openaiApiKey || settings.geminiApiKey 
                        ? `Live AI (${settings.selectedModel})` 
                        : 'Template Mock Pipeline'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                    Using templates for offline, local evaluation. Provide keys in Settings to connect GPT/Gemini models directly.
                  </p>
                </div>

              </div>

              {/* Right Column: Asset Text Area Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  
                  {/* File Upload / Demo Helpers bar */}
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    borderBottom: '1px solid var(--border-glass)',
                    paddingBottom: '14px'
                  }}>
                    <h3 style={{ fontSize: '1rem', color: 'white' }}>Asset Source Content</h3>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button className="btn btn-secondary" onClick={handleDemoLoad} style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
                        Load Demo Article
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => fileInputRef.current?.click()}
                        style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                      >
                        <Upload size={14} />
                        {uploadedFileName ? 'Change File' : 'Upload File'}
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        onClick={startRecording}
                        style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                      >
                        <Mic size={14} />
                        <span>Record Voice</span>
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        accept=".txt,.md,audio/*,video/*" 
                        style={{ display: 'none' }} 
                      />
                    </div>
                  </div>

                  {/* Metadata Fields */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Title (optional)</label>
                      <input 
                        type="text" 
                        className="glass-input" 
                        value={sourceTitle}
                        onChange={(e) => setSourceTitle(e.target.value)}
                        placeholder="e.g. Validation Strategy" 
                        style={{ padding: '10px' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Source URL (optional)</label>
                      <input 
                        type="text" 
                        className="glass-input" 
                        value={sourceUrl}
                        onChange={(e) => setSourceUrl(e.target.value)}
                        placeholder="e.g. https://yoursite.com" 
                        style={{ padding: '10px' }}
                      />
                    </div>
                  </div>

                  {/* Upload File Badge indicator */}
                  {uploadedFileName && (
                    <div style={{ 
                      fontSize: '0.8rem', 
                      background: 'rgba(255,255,255,0.03)', 
                      padding: '8px 12px', 
                      borderRadius: '8px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      border: '1px solid var(--border-glass)'
                    }}>
                      <span style={{ color: 'var(--text-muted)' }}>📂 Loaded file: <strong style={{ color: 'white' }}>{uploadedFileName}</strong></span>
                      <button onClick={() => { setUploadedFileName(''); setInputText(''); setIsAudioFile(false); setUploadedFile(null); setTranscriptionError(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent-pink)', cursor: 'pointer' }}>Remove</button>
                    </div>
                  )}

                  {/* Conditional Render: Audio panel OR Textarea */}
                  {isAudioFile ? (
                    <div style={{
                      background: 'rgba(139, 92, 246, 0.05)',
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: '12px',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '16px',
                      animation: 'slideIn 0.3s ease-out'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '10px',
                          backgroundColor: 'rgba(139, 92, 246, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--accent-purple)'
                        }}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: isTranscribing ? 'pulse-animation 1.5s infinite' : 'none' }}>
                            <path d="M3 10v4M6 6v12M9 3v18M12 9v6M15 5v14M18 8v8M21 11v2" />
                          </svg>
                        </div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: '0.92rem', color: 'white', fontWeight: 600 }}>Audio / Video File Detected</h4>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {uploadedFile ? `${(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB` : ''} • Ready for Whisper transcription
                          </p>
                        </div>
                      </div>

                      {transcriptionError && (
                        <div style={{
                          background: 'rgba(239, 68, 68, 0.08)',
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                          borderRadius: '8px',
                          padding: '10px 14px',
                          fontSize: '0.8rem',
                          color: '#fca5a5',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <AlertCircle size={14} style={{ flexShrink: 0 }} />
                          <span>{transcriptionError}</span>
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button 
                          className="btn btn-primary" 
                          onClick={handleTranscribeAudio} 
                          disabled={isTranscribing || !!transcriptionError}
                          style={{
                            padding: '12px',
                            background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-indigo))',
                            width: '100%',
                            boxShadow: 'none'
                          }}
                        >
                          {isTranscribing ? (
                            <>
                              <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite', display: 'inline-block', verticalAlign: 'middle', marginRight: '6px' }} />
                              <span>Transcribing via Whisper-1...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={16} />
                              <span>Transcribe Audio File</span>
                            </>
                          )}
                        </button>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textAlign: 'center' }}>
                          {settings.openaiApiKey 
                            ? "Connected directly to OpenAI audio API endpoints." 
                            : "Running in Mock/Demo mode (requires OpenAI API key in Settings)."}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div style={{ position: 'relative' }}>
                      <textarea
                        className="glass-input"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Paste your blog article, video transcript, script, or write from scratch here..."
                        style={{
                          width: '100%',
                          height: '280px',
                          padding: '16px',
                          fontSize: '0.95rem',
                          lineHeight: 1.6,
                          resize: 'vertical',
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        bottom: '12px',
                        right: '12px',
                        fontSize: '0.75rem',
                        color: 'var(--text-dim)',
                        background: 'rgba(0,0,0,0.5)',
                        padding: '3px 8px',
                        borderRadius: '4px'
                      }}>
                        {stats.words} words
                      </div>
                    </div>
                  )}

                  {/* Text Stats footer */}
                  {inputText && (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      background: 'rgba(0,0,0,0.1)',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)'
                    }}>
                      <span>Sentences: <strong style={{ color: 'white' }}>{stats.sentences}</strong></span>
                      <span>Estimated Reading Time: <strong style={{ color: 'white' }}>{stats.time} min</strong></span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button 
                    className="btn btn-primary" 
                    onClick={handleGenerate} 
                    disabled={!inputText || selectedPlatforms.length === 0}
                    style={{ padding: '14px', width: '100%', fontSize: '1.05rem', marginTop: '10px' }}
                  >
                    <span>Execute Content Repurposing Pipeline</span>
                    <ArrowRight size={18} />
                  </button>

                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOADING STATE PAGE */}
        {appState === 'generating' && (
          <div className="glass-panel glass-panel-glow" style={{
            maxWidth: '600px',
            margin: '60px auto 0',
            padding: '40px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            
            {/* Spinning Loader */}
            <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto' }}>
              <div style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: '4px solid var(--border-glass)',
                borderTopColor: 'var(--accent-purple)',
                animation: 'spin 1s linear infinite'
              }} />
              <div style={{
                position: 'absolute',
                inset: '12px',
                borderRadius: '50%',
                border: '4px solid var(--border-glass)',
                borderBottomColor: 'var(--accent-pink)',
                animation: 'spin 1.5s linear infinite reverse'
              }} />
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={24} className="text-gradient-purple" style={{ animation: 'pulse-animation 1.5s infinite' }} />
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
                Multiplying Your Asset...
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{loadingStep}</p>
            </div>

            {/* Custom Progress Bar */}
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: 'rgba(0,0,0,0.3)',
              borderRadius: '99px',
              overflow: 'hidden',
              border: '1px solid var(--border-glass)'
            }}>
              <div style={{
                width: `${loadingProgress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-pink))',
                borderRadius: '99px',
                transition: 'width 0.4s ease-out'
              }} />
            </div>

            {/* Pipeline Logs Console */}
            <div style={{
              background: 'rgba(0,0,0,0.35)',
              border: '1px solid var(--border-glass)',
              borderRadius: '12px',
              padding: '16px',
              textAlign: 'left',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              color: '#34d399',
              maxHeight: '160px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              {loadingTimeline.map((log, idx) => (
                <div key={idx} style={{ animation: 'slideIn 0.2s ease-out' }}>
                  &gt; {log}
                </div>
              ))}
              <div className="pulse">&gt; Loading...</div>
            </div>

          </div>
        )}

        {/* DASHBOARD RESULT STATE */}
        {appState === 'dashboard' && job && (
          <div className="animate-slide-in dashboard-layout">
            
            {/* Sidebar Platforms Navigation */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="glass-panel" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-dim)', marginBottom: '14px' }}>
                  Platforms
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedPlatforms.map(platform => {
                    const config = PLATFORM_CONFIGS[platform] || PLATFORM_CONFIGS.twitter;
                    const isActive = activePlatform === platform;
                    const piecesCount = job.pieces.filter(p => p.platform === platform).length;

                    return (
                      <button
                        key={platform}
                        className={`platform-tab ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          setActivePlatform(platform);
                          setActivePieceIdx(0);
                          const platPieces = job.pieces.filter(p => p.platform === platform);
                          setEditingContent(platPieces[0]?.content || '');
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          justifyContent: 'space-between',
                          '--tab-border-color': config.color
                        } as React.CSSProperties}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ color: isActive ? config.color : 'var(--text-muted)', display: 'flex' }}>
                            {platform === 'twitter' && <TwitterIcon size={18} />}
                            {platform === 'linkedin' && <LinkedinIcon size={18} />}
                            {platform === 'tiktok' && <Play size={18} />}
                            {platform === 'instagram' && <InstagramIcon size={18} />}
                            {platform === 'youtube_shorts' && <AlertCircle size={18} />}
                            {platform === 'newsletter' && <Mail size={18} />}
                          </span>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{config.name}</span>
                        </div>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          background: isActive ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.2)',
                          padding: '2px 8px',
                          borderRadius: '20px',
                          color: isActive ? 'white' : 'var(--text-muted)'
                        }}>
                          {piecesCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Global Export panel card */}
              <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Export Assets
                </h4>
                
                <div style={{ position: 'relative' }}>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => setShowExportMenu(!showExportMenu)}
                    style={{ width: '100%', padding: '10px' }}
                  >
                    <Download size={16} />
                    <span>Download Options</span>
                  </button>

                  {showExportMenu && (
                    <div className="glass-panel" style={{
                      position: 'absolute',
                      top: '105%',
                      left: 0,
                      right: 0,
                      zIndex: 50,
                      padding: '8px',
                      background: '#0d0a1b',
                      borderRadius: '12px',
                      border: '1px solid var(--border-glass-bright)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}>
                      <button 
                        onClick={() => handleExport('markdown')} 
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          padding: '8px 12px',
                          color: 'var(--text-primary)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          borderRadius: '6px',
                          fontSize: '0.82rem',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <FileText size={14} className="text-gradient-purple" />
                        Download Markdown Report
                      </button>
                      <button 
                        onClick={() => handleExport('csv')} 
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          padding: '8px 12px',
                          color: 'var(--text-primary)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          borderRadius: '6px',
                          fontSize: '0.82rem',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <FileDown size={14} style={{ color: 'var(--color-linkedin)' }} />
                        Download Bulk CSV
                      </button>
                      <button 
                        onClick={() => handleExport('buffer')} 
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          padding: '8px 12px',
                          color: 'var(--text-primary)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          borderRadius: '6px',
                          fontSize: '0.82rem',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Calendar size={14} style={{ color: 'var(--color-newsletter)' }} />
                        Download Buffer Queue
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </aside>

            {/* Main Panel Work Workspace */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Top Sub-tabs of active platform formats */}
              <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {getPlatformPieces().map((piece, index) => {
                    const isSelected = activePieceIdx === index;
                    return (
                      <button
                        key={index}
                        onClick={() => {
                          setActivePieceIdx(index);
                          setEditingContent(piece.content);
                          setShowRefineInput(false);
                        }}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: 'none',
                          background: isSelected ? 'rgba(255,255,255,0.08)' : 'transparent',
                          color: isSelected ? 'white' : 'var(--text-muted)',
                          fontWeight: 600,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          borderBottom: isSelected ? `2px solid ${PLATFORM_CONFIGS[activePlatform]?.color || 'var(--accent-purple)'}` : 'none'
                        }}
                      >
                        {piece.format_type.replace(/_/g, ' ').toUpperCase()}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`badge badge-${getPlatformPieces()[activePieceIdx]?.estimated_engagement || 'medium'}`}>
                    Engagement: {getPlatformPieces()[activePieceIdx]?.estimated_engagement}
                  </span>
                </div>
              </div>

              {/* Editing & Visual Mock Side-by-Side Area */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '20px',
                alignItems: 'start'
              }} className="main-layout">
                
                {/* Editor Box */}
                <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1rem', color: 'white' }}>Editor Content</h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                      {editingContent.length} / {PLATFORM_CONFIGS[activePlatform]?.max_length || 3000} chars
                    </span>
                  </div>

                  <textarea
                    className="glass-input"
                    value={editingContent}
                    onChange={(e) => handleContentEdit(e.target.value)}
                    style={{
                      width: '100%',
                      height: '240px',
                      padding: '16px',
                      fontSize: '0.92rem',
                      lineHeight: 1.55,
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />

                  {/* Actions Row */}
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button className="btn btn-secondary" onClick={handleCopy} style={{ flex: 1 }}>
                      {copied ? <Check size={16} color="#10B981" /> : <Copy size={16} />}
                      <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
                    </button>
                    
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => setShowRefineInput(!showRefineInput)}
                      style={{ flex: 1 }}
                    >
                      <RefreshCw size={16} />
                      <span>Refine with AI</span>
                    </button>
                  </div>

                  {/* Inline Refine Prompt */}
                  {showRefineInput && (
                    <div style={{
                      background: 'rgba(0,0,0,0.15)',
                      border: '1px dashed var(--border-glass-bright)',
                      borderRadius: '12px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      animation: 'slideIn 0.25s ease-out'
                    }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white' }}>
                        Refinement Instruction
                      </div>
                      <input 
                        type="text" 
                        className="glass-input" 
                        value={customRefinePrompt}
                        onChange={(e) => setCustomRefinePrompt(e.target.value)}
                        placeholder="e.g., make it more humorous, add emojis, focus on point 3"
                        style={{ padding: '10px', fontSize: '0.85rem' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button className="btn btn-secondary" onClick={() => setShowRefineInput(false)} style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                          Cancel
                        </button>
                        <button 
                          className="btn btn-primary" 
                          onClick={handleRegeneratePiece} 
                          disabled={isRegeneratingSingle}
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        >
                          {isRegeneratingSingle ? 'Applying...' : 'Rewrite Content'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Metadata and Hashtags */}
                  {getPlatformPieces()[activePieceIdx] && (
                    <div style={{
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: '8px',
                      padding: '14px',
                      fontSize: '0.8rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div>
                        <strong style={{ color: 'white' }}>Extracted Hook:</strong>
                        <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontStyle: 'italic' }}>
                          "{getPlatformPieces()[activePieceIdx].hook}"
                        </p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '8px', marginTop: '4px' }}>
                        <strong style={{ color: 'white' }}>Hashtags:</strong>
                        <p style={{ color: 'var(--accent-purple)', marginTop: '4px' }}>
                          {getPlatformPieces()[activePieceIdx].hashtags}
                        </p>
                      </div>
                    </div>
                  )}

                </div>

                {/* Platform Native Preview Frame Mockup */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Native Feed Preview
                    </h3>
                  </div>

                  {getPlatformPieces()[activePieceIdx] && (
                    <PlatformPreview piece={getPlatformPieces()[activePieceIdx]} />
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer style={{
        textAlign: 'center',
        padding: '24px',
        fontSize: '0.75rem',
        color: 'var(--text-dim)',
        borderTop: '1px solid var(--border-glass)',
        marginTop: 'auto',
        background: 'rgba(0,0,0,0.2)'
      }}>
        © 2026 Antigravity Systems Inc. Built for Multi-Platform Content Distribution.
      </footer>

      {/* SETTINGS PANEL MODAL */}
      {showSettings && (
        <SettingsPanel 
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* VOICE RECORDING OVERLAY MODAL */}
      {isRecording && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(5, 3, 10, 0.85)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <div className="glass-panel glass-panel-glow" style={{
            width: '100%',
            maxWidth: '400px',
            padding: '32px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            border: '1px solid rgba(239, 68, 68, 0.2)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Voice dictation active
              </span>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', color: 'white' }}>
                Recording Ideas...
              </h3>
            </div>

            <div className="equalizer">
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
              <div className="equalizer-bar" />
            </div>

            <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto' }}>
              <div className="pulsing-record" style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }} />
              <div style={{
                position: 'absolute',
                inset: '10px',
                borderRadius: '50%',
                backgroundColor: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)'
              }}>
                <Mic size={28} color="white" />
              </div>
            </div>

            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', fontFamily: 'monospace', color: 'white' }}>
              {formatTime(recordingTime)}
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              Speak your thoughts clearly. Max length is 5 minutes.
            </p>

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button 
                className="btn btn-secondary" 
                onClick={cancelRecording} 
                style={{ flex: 1, display: 'flex', gap: '8px', color: '#ef4444' }}
              >
                <Trash2 size={16} />
                <span>Discard</span>
              </button>
              
              <button 
                className="btn btn-primary" 
                onClick={stopRecording}
                style={{
                  flex: 1,
                  display: 'flex',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.25)'
                }}
              >
                <Square size={16} fill="white" />
                <span>Stop & Save</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
export { App };
