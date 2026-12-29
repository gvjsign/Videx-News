import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Radio,
  Video,
  Mic,
  Settings,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Monitor,
  Camera,
  Layers,
  Zap,
  Play
} from 'lucide-react';
import { Channel } from '../types';
import { INITIAL_CATEGORIES } from '../data/mockData';

interface LiveMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartLive: (liveData: any) => void;
  channels: Channel[];
  targetChannelId?: string;
  currentUser: any;
}

export const LiveMeetingModal: React.FC<LiveMeetingModalProps> = ({
  isOpen,
  onClose,
  onStartLive,
  channels = [],
  targetChannelId,
  currentUser
}) => {
  const [step, setStep] = useState<'setup' | 'broadcast'>('setup');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('News & Politics');
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [streamQuality, setBroadcastQuality] = useState('1080p');
  
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  
  const targetChannel = React.useMemo(() => {
    if (targetChannelId) {
      const match = channels.find(c => c.id === targetChannelId);
      if (match) return match;
    }
    return channels.find(c => c.isJoined || c.isOwner) || channels[0];
  }, [channels, targetChannelId]);

  useEffect(() => {
    if (isOpen && step === 'setup') {
      startCameraPreview();
    }
    return () => {
      stopCameraPreview();
    };
  }, [isOpen, step, isCameraOff]);

  const startCameraPreview = async () => {
    if (isCameraOff) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: !isMuted });
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Camera preview failed:", err);
    }
  };

  const stopCameraPreview = () => {
    if (videoPreviewRef.current && videoPreviewRef.current.srcObject) {
      const stream = videoPreviewRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoPreviewRef.current.srcObject = null;
    }
  };

  const handleStartBroadcast = () => {
    if (!title.trim()) return;
    
    const liveData = {
      id: `live-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category: category,
      channelId: targetChannel?.id,
      channelName: targetChannel?.name,
      channelAvatar: targetChannel?.avatar,
      isLive: true,
      viewsCount: 0,
      uploadedAt: 'LIVE',
      timestamp: Date.now(),
      thumbnailUrl: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' // Mock live stream URL
    };
    
    onStartLive(liveData);
    setStep('broadcast');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-4xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-500/20">
              <Radio className={`w-6 h-6 ${step === 'broadcast' ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white">
                {step === 'setup' ? 'Go Live on Videx' : 'Broadcast Live Now'}
              </h2>
              <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
                {targetChannel?.name} Broadcast Studio
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-6 h-6 text-zinc-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Left Column: Preview & Controls */}
          <div className="lg:col-span-3 space-y-6">
            <div className="relative aspect-video rounded-3xl bg-zinc-100 dark:bg-zinc-950 overflow-hidden shadow-inner border border-zinc-200 dark:border-zinc-800 group">
              {isCameraOff ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 gap-3">
                   <div className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                      <Camera className="w-10 h-10 opacity-30" />
                   </div>
                   <p className="text-sm font-bold">Camera is Off</p>
                </div>
              ) : (
                <video 
                  ref={videoPreviewRef}
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover"
                />
              )}
              
              {/* Overlay HUD */}
              <div className="absolute top-4 left-4 flex gap-2">
                 <div className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-black text-white uppercase tracking-wider flex items-center gap-1.5 border border-white/10">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    Preview
                 </div>
                 <div className="px-3 py-1 rounded-full bg-blue-500/80 backdrop-blur-md text-[10px] font-black text-white uppercase tracking-wider border border-white/10">
                    {streamQuality}
                 </div>
              </div>

              {/* Camera/Mic Controls */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-white/10 shadow-2xl transition-transform group-hover:translate-y-0 translate-y-4 opacity-0 group-hover:opacity-100 duration-300">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-3 rounded-xl transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  <Mic className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setIsCameraOff(!isCameraOff)}
                  className={`p-3 rounded-xl transition-all ${isCameraOff ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  <Camera className="w-5 h-5" />
                </button>
                <div className="w-[1px] h-8 bg-white/10 mx-1" />
                <button className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20">
                  <Monitor className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30">
                  <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    Security Check
                  </h4>
                  <p className="text-xs font-bold text-zinc-600 dark:text-zinc-300">End-to-end encrypted broadcast stream active.</p>
               </div>
               <div className="p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30">
                  <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-amber-500" />
                    Stream Health
                  </h4>
                  <p className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Latency: 24ms • Connection: Excellent</p>
               </div>
            </div>
          </div>

          {/* Right Column: Broadcast Metadata */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-zinc-500 uppercase tracking-wider">Broadcast Title</label>
                <input 
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What is happening right now?"
                  className="w-full px-5 py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-2 border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-950 outline-none transition-all font-bold text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-zinc-500 uppercase tracking-wider">Broadcast Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide more context for your district members..."
                  rows={3}
                  className="w-full px-5 py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-2 border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-950 outline-none transition-all font-medium text-xs resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-zinc-500 uppercase tracking-wider">Content Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-5 py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-2 border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-950 outline-none transition-all font-bold text-sm appearance-none cursor-pointer"
                >
                  {INITIAL_CATEGORIES.filter(c => c !== 'All').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="Breaking News">Breaking News</option>
                  <option value="Live Investigation">Live Investigation</option>
                </select>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900 text-white space-y-4 shadow-xl">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black">Broadcast Visibility</h4>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-tight">Public • All Channel Members</p>
                  </div>
               </div>
               <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                 Your live meeting will be pushed to the home feed of all **{targetChannel?.name}** members and district subscribers.
               </p>
               
               <button 
                onClick={handleStartBroadcast}
                disabled={!title.trim()}
                className="w-full py-4 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:grayscale text-white font-black text-sm flex items-center justify-center gap-3 shadow-lg shadow-red-600/30 transition-all active:scale-95"
               >
                 <Play className="w-4 h-4 fill-white" />
                 <span>Go Live Now</span>
               </button>
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="px-8 py-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Videx News Quality Standards Applied</span>
           </div>
           <div className="flex items-center gap-4 text-[11px] font-bold text-zinc-500">
              <span className="cursor-pointer hover:text-zinc-900 dark:hover:text-white transition-colors">Broadcast Guidelines</span>
              <span>•</span>
              <span className="cursor-pointer hover:text-zinc-900 dark:hover:text-white transition-colors">Safety Console</span>
           </div>
        </div>
      </div>
    </div>
  );
};
