import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  X,
  Tv,
  Eye,
  Pause,
  Play,
  RotateCcw,
  VolumeX,
  Volume2,
  Image as ImageIcon,
  Sparkles,
  ExternalLink,
  FastForward,
  CheckCircle2,
  Sliders,
  AlertTriangle,
  Target,
  DollarSign,
  Link2,
  Check,
  AlertCircle,
  Monitor,
  Smartphone,
  Layers,
  Video,
  Plus,
  RefreshCw,
  Maximize2,
  Minimize2,
  Trash2,
  LayoutGrid,
  List,
} from 'lucide-react';
import { VidexAd } from '../types';
import { AD_TARGET_CATEGORIES, getStoredVidexAds, saveStoredVidexAds } from '../data/ads';

export interface AdVersionPreset {
  id: string;
  name: string;
  category: string;
  aspectRatio: '16:9' | '9:16';
  url: string;
  title: string;
  advertiser: string;
  ctaText: string;
  badge: string;
  description: string;
}

export const SAMPLE_DESKTOP_PRESETS: AdVersionPreset[] = [
  {
    id: 'dt-realestate',
    name: 'Sobha Golf Villas (16:9 4K)',
    category: 'Real Estate & Luxury',
    aspectRatio: '16:9',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    title: 'Sobha Luxury Golf Villas 2026',
    advertiser: 'Sobha Developers',
    ctaText: 'Explore Villas',
    badge: 'LUXURY SHOWCASE',
    description: 'Exclusive 5-bedroom panoramic golf course villas with infinity pools and private concierge.',
  },
  {
    id: 'dt-tech',
    name: 'NextGen Cloud AI Platform (16:9)',
    category: 'Tech',
    aspectRatio: '16:9',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    title: 'NextGen Cloud AI Infrastructure',
    advertiser: 'Google Cloud Premier',
    ctaText: 'Start Free Trial',
    badge: 'AI INNOVATION',
    description: 'Deploy intelligent machine learning pipelines with instant scale and serverless inference.',
  },
  {
    id: 'dt-ev',
    name: 'Apex EV Hyper-Sedan (16:9)',
    category: 'Automotive & EV',
    aspectRatio: '16:9',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    title: 'Apex EV Performance Hyper-Sedan',
    advertiser: 'Apex Mobility Motors',
    ctaText: 'Book Test Drive',
    badge: 'NEXTGEN MOBILITY',
    description: '0 to 100 km/h in 2.1 seconds with 850km range and autonomous highway autopilot.',
  },
  {
    id: 'dt-fintech',
    name: 'Alpha Wealth Prime (16:9)',
    category: 'FinTech & Banking',
    aspectRatio: '16:9',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    title: 'Alpha Wealth Global Trading',
    advertiser: 'Alpha Financial Inc',
    ctaText: 'Claim $500 Bonus',
    badge: 'ZERO COMMISSION',
    description: 'Global equities, fractional real estate and gold portfolio management with automated rebalancing.',
  },
];



export const isValidHttpUrl = (urlString: string): boolean => {
  if (!urlString || typeof urlString !== 'string') return false;
  const trimmed = urlString.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('blob:')) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Automatically cleans any currency string or input by removing all non-numeric
 * characters (except valid decimal points) and returns a clean numeric number.
 */
export const cleanCurrencyToNumber = (val: string | number | undefined | null): number => {
  if (val === undefined || val === null) return 0;
  if (typeof val === 'number') return isFinite(val) ? val : 0;
  
  const str = String(val).trim();
  if (!str) return 0;

  // Remove '$', commas, letters, spaces and any character except digits and dot
  const cleaned = str.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;

  // Handle accidental multiple dots (keep only the first dot)
  const parts = cleaned.split('.');
  const normalizedStr = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : parts[0];
  const num = parseFloat(normalizedStr);
  return !isNaN(num) && isFinite(num) ? num : 0;
};

/**
 * Automatically cleans and formats currency inputs in the budget field,
 * prefixing the value with '$' and formatting integer/decimal parts with commas.
 * (e.g. "5000" -> "$5,000", "12500.5" -> "$12,500.50", "abc$25000" -> "$25,000")
 */
export const formatCurrencyInput = (
  val: string | number | undefined | null,
  prefix: string = '$'
): string => {
  if (val === undefined || val === null) return '';
  const str = String(val).trim();
  if (!str) return '';

  // Extract only digits and dots
  const digitsAndDots = str.replace(/[^0-9.]/g, '');
  if (!digitsAndDots) return '';

  const parts = digitsAndDots.split('.');
  const rawInt = parts[0] ? parts[0].replace(/^0+(?=\d)/, '') || '0' : '0';
  const integerPart = rawInt ? Number(rawInt).toLocaleString('en-US') : '0';

  if (parts.length > 1) {
    const decimalPart = parts.slice(1).join('').slice(0, 2);
    return `${prefix}${integerPart}.${decimalPart}`;
  }

  return `${prefix}${integerPart}`;
};

/**
 * Live cleaner during user typing: preserves typing interaction while enforcing
 * '$' prefix and numeric formatting.
 */
export const cleanAndFormatCurrencyLive = (
  rawVal: string,
  prefix: string = '$'
): string => {
  if (!rawVal || rawVal === prefix) return prefix;

  // If user cleared the input
  const stripped = rawVal.replace(/[^0-9.]/g, '');
  if (!stripped) return '';

  const hasTrailingDot = rawVal.endsWith('.');
  const parts = stripped.split('.');
  const rawInt = parts[0] ? parts[0].replace(/^0+(?=\d)/, '') || '0' : '0';
  const integerPart = rawInt ? Number(rawInt).toLocaleString('en-US') : '0';

  if (parts.length > 1) {
    const decimalPart = parts.slice(1).join('').slice(0, 2);
    return `${prefix}${integerPart}.${decimalPart}`;
  }

  if (hasTrailingDot) {
    return `${prefix}${integerPart}.`;
  }

  return `${prefix}${integerPart}`;
};

export const isValidBudgetNumber = (val: string | number | undefined): boolean => {
  if (val === undefined || val === null) return false;
  const num = cleanCurrencyToNumber(val);
  return num > 0;
};

interface UploadAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdSaved?: (savedAd: VidexAd) => void;
  initialAdId?: string | null;
}

export const UploadAdModal: React.FC<UploadAdModalProps> = ({
  isOpen,
  onClose,
  onAdSaved,
  initialAdId = null,
}) => {
  const [adModalMode, setAdModalMode] = useState<'form' | 'preview'>('form');
  const [previewTab, setPreviewTab] = useState<'feed' | 'player'>('feed');
  const [feedPreviewLayout, setFeedPreviewLayout] = useState<'grid' | 'row'>('grid');
  const [feedPreviewMuted, setFeedPreviewMuted] = useState(true);
  const [modalPreviewPlaying, setModalPreviewPlaying] = useState(true);
  const [modalPreviewMuted, setModalPreviewMuted] = useState(true);
  const [modalPreviewTimeLeft, setModalPreviewTimeLeft] = useState(15);
  const [modalPreviewDevice, setModalPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [adUploadId, setAdUploadId] = useState<string | null>(initialAdId);
  const [adUploadTitle, setAdUploadTitle] = useState('');
  const [adUploadAdvertiser, setAdUploadAdvertiser] = useState('');
  const [adUploadCategory, setAdUploadCategory] = useState('Real Estate & Luxury');
  const [adUploadMediaUrl, setAdUploadMediaUrl] = useState('');
  
  // Version Mode: 'desktop' (16:9)
  const [adVersionMode, setAdVersionMode] = useState<'desktop'>('desktop');
  const [desktopMediaUrl, setDesktopMediaUrl] = useState('');
  const [desktopFilePreview, setDesktopFilePreview] = useState<string | null>(null);
  const [desktopFileName, setDesktopFileName] = useState<string>('');
  


  // Full 16:9 Desktop Preview Modal State
  const [showFullDesktopPreviewModal, setShowFullDesktopPreviewModal] = useState(false);
  const [fullDesktopPlaying, setFullDesktopPlaying] = useState(true);
  const [fullDesktopMuted, setFullDesktopMuted] = useState(false);
  const [fullDesktopVolume, setFullDesktopVolume] = useState(0.85);
  const [fullDesktopCurrentTime, setFullDesktopCurrentTime] = useState(0);
  const [fullDesktopDuration, setFullDesktopDuration] = useState(15);
  const [fullDesktopShowOverlay, setFullDesktopShowOverlay] = useState(true);
  const [fullDesktopPlaybackSpeed, setFullDesktopPlaybackSpeed] = useState(1);
  const [fullDesktopCountdown, setFullDesktopCountdown] = useState(15);
  const [fullDesktopIsNativeFullscreen, setFullDesktopIsNativeFullscreen] = useState(false);
  const fullDesktopVideoRef = useRef<HTMLVideoElement | null>(null);
  const fullDesktopContainerRef = useRef<HTMLDivElement | null>(null);
  const desktopFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDesktopDragging, setIsDesktopDragging] = useState(false);
  const [desktopMediaType, setDesktopMediaType] = useState<'video' | 'image'>('video');

  const [adUploadAspectRatio, setAdUploadAspectRatio] = useState<'16:9'>('16:9');
  const [adUploadDuration, setAdUploadDuration] = useState<10 | 15 | 20>(15);
  const [adUploadTargetUrl, setAdUploadTargetUrl] = useState('https://videx.news');
  const [adUploadCtaText, setAdUploadCtaText] = useState('Visit Site');
  const [adUploadBadge, setAdUploadBadge] = useState('EXCLUSIVE');
  const [adUploadDiscountCode, setAdUploadDiscountCode] = useState('');
  const [adUploadDescription, setAdUploadDescription] = useState('');
  const [adUploadBudget, setAdUploadBudget] = useState('$5,000');
  const [adUploadDailyBudget, setAdUploadDailyBudget] = useState('$500');
  const [adUploadCurrency, setAdUploadCurrency] = useState<'INR' | 'USD'>('USD');
  const [adUploadIsActive, setAdUploadIsActive] = useState<boolean>(true);
  const [adUploadIsFreeAd, setAdUploadIsFreeAd] = useState<boolean>(false);
  const [adUploadFilePreview, setAdUploadFilePreview] = useState<string | null>(null);
  const [adUploadFileName, setAdUploadFileName] = useState<string>('');
  const [adUploadError, setAdUploadError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<{
    title?: string;
    advertiser?: string;
    desktopMediaUrl?: string;
    targetUrl?: string;
    budget?: string;
    dailyBudget?: string;
  }>({});
  const [touchedFields, setTouchedFields] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (isOpen) {
      if (initialAdId) {
        const stored = getStoredVidexAds();
        const existing = stored.find((a) => a.id === initialAdId);
        if (existing) {
          setAdUploadId(existing.id);
          setAdUploadTitle(existing.title || '');
          setAdUploadAdvertiser(existing.advertiser || '');
          setAdUploadCategory(existing.category || 'Real Estate & Luxury');
          setAdUploadMediaUrl(existing.mediaUrl || '');
          setAdUploadFilePreview(existing.mediaUrl || null);
          const dtUrl = existing.desktopMediaUrl || (existing.aspectRatio !== '9:16' ? existing.mediaUrl : '');
          
          setDesktopMediaUrl(dtUrl || '');
          setDesktopFilePreview(dtUrl || null);
          setDesktopMediaType((existing.type as 'video' | 'image') || 'video');

          setAdVersionMode('desktop');
          setModalPreviewDevice('desktop');
          setAdModalMode('form');

          setAdUploadDuration((existing.duration as 10 | 15 | 20) || 15);
          setAdUploadTargetUrl(existing.targetUrl || 'https://videx.news');
          setAdUploadCtaText(existing.ctaText || 'Visit Site');
          setAdUploadBadge(existing.badge || 'EXCLUSIVE');
          setAdUploadDiscountCode(existing.discountCode || '');
          setAdUploadDescription(existing.description || '');
          setAdUploadBudget(formatCurrencyInput(existing.budget ?? 5000));
          setAdUploadDailyBudget(existing.dailyBudget ? formatCurrencyInput(existing.dailyBudget) : '');
          setAdUploadCurrency((existing.currency as 'INR' | 'USD') || 'USD');
          setAdUploadIsActive(existing.isActive !== undefined ? existing.isActive : true);
        }
      } else {
        setAdUploadId(null);
        setAdUploadTitle('');
        setAdUploadAdvertiser('');
        setAdUploadMediaUrl('');
        setAdUploadFilePreview(null);
        setAdUploadFileName('');
        setDesktopMediaUrl('');
        setDesktopFilePreview(null);
        setDesktopFileName('');
        setAdVersionMode('desktop');
        setModalPreviewDevice('desktop');
        setAdUploadAspectRatio('16:9');
        setAdUploadDescription('');
        setAdUploadDiscountCode('');
        setAdUploadBudget('$5,000');
        setAdUploadDailyBudget('$500');
        setAdUploadCurrency('USD');
        setAdUploadIsActive(true);
        setAdUploadError('');
      }
      setFieldErrors({});
      setTouchedFields({});
      setAdModalMode('form');
    }
  }, [isOpen, initialAdId]);

  // Handle modal preview countdown simulation
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isOpen && adModalMode === 'preview' && modalPreviewPlaying) {
      timer = setInterval(() => {
        setModalPreviewTimeLeft((prev) => {
          if (prev <= 1) {
            return adUploadDuration; // loop preview
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isOpen, adModalMode, modalPreviewPlaying, adUploadDuration]);

  // Full Desktop 16:9 Preview Countdown & Fullscreen Sync
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (showFullDesktopPreviewModal && fullDesktopPlaying) {
      timer = setInterval(() => {
        setFullDesktopCountdown((prev) => {
          if (prev <= 1) {
            return adUploadDuration;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showFullDesktopPreviewModal, fullDesktopPlaying, adUploadDuration]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setFullDesktopIsNativeFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullDesktopNativeFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (fullDesktopContainerRef.current) {
          await fullDesktopContainerRef.current.requestFullscreen();
          setFullDesktopIsNativeFullscreen(true);
        }
      } else {
        await document.exitFullscreen();
        setFullDesktopIsNativeFullscreen(false);
      }
    } catch (err) {
      console.warn('Native fullscreen error:', err);
    }
  };

  const handleFullDesktopSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetSec = parseFloat(e.target.value);
    setFullDesktopCurrentTime(targetSec);
    if (fullDesktopVideoRef.current) {
      fullDesktopVideoRef.current.currentTime = targetSec;
    }
  };

  const handleFullDesktopVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setFullDesktopVolume(val);
    if (fullDesktopVideoRef.current) {
      fullDesktopVideoRef.current.volume = val;
      if (val === 0) {
        fullDesktopVideoRef.current.muted = true;
        setFullDesktopMuted(true);
      } else if (fullDesktopMuted) {
        fullDesktopVideoRef.current.muted = false;
        setFullDesktopMuted(false);
      }
    }
  };

  const handleFullDesktopSpeedChange = (speed: number) => {
    setFullDesktopPlaybackSpeed(speed);
    if (fullDesktopVideoRef.current) {
      fullDesktopVideoRef.current.playbackRate = speed;
    }
  };

  const markTouched = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const handleInsertDesktopPreset = (preset: AdVersionPreset) => {
    setAdVersionMode('desktop');
    setAdUploadAspectRatio('16:9');
    setModalPreviewDevice('desktop');
    setDesktopMediaUrl(preset.url);
    setDesktopFilePreview(preset.url);
    setAdUploadMediaUrl(preset.url);
    setAdUploadFilePreview(preset.url);
    
    if (!adUploadTitle || adUploadTitle.startsWith('Custom Ad') || adUploadTitle === 'Featured Campaign') {
      setAdUploadTitle(preset.title);
    }
    if (!adUploadAdvertiser || adUploadAdvertiser === 'Featured Advertiser') {
      setAdUploadAdvertiser(preset.advertiser);
    }
    setAdUploadCategory(preset.category);
    setAdUploadCtaText(preset.ctaText);
    setAdUploadBadge(preset.badge);
    if (preset.description) {
      setAdUploadDescription(preset.description);
    }
    setAdUploadError('');
    setFieldErrors((prev) => ({ ...prev, mediaUrl: undefined, desktopMediaUrl: undefined }));
  };



  const processDesktopAdFile = (file: File) => {
    const isVideo =
      file.type.startsWith('video/') ||
      file.name.endsWith('.mp4') ||
      file.name.endsWith('.webm') ||
      file.name.endsWith('.mov') ||
      file.name.endsWith('.mkv');
    const isImage =
      file.type.startsWith('image/') ||
      file.name.endsWith('.png') ||
      file.name.endsWith('.jpg') ||
      file.name.endsWith('.jpeg') ||
      file.name.endsWith('.webp') ||
      file.name.endsWith('.gif');

    if (!isVideo && !isImage) {
      setAdUploadError('Please select a valid media file (Video: MP4, WebM, MOV, MKV or Image: PNG, JPG, WebP).');
      setFieldErrors((prev) => ({ ...prev, desktopMediaUrl: 'Unsupported format. Use video or image.' }));
      return;
    }

    setDesktopMediaType(isVideo ? 'video' : 'image');
    setAdUploadError('');
    setFieldErrors((prev) => ({ ...prev, mediaUrl: undefined, desktopMediaUrl: undefined }));
    setDesktopFileName(file.name);

    const objectUrl = URL.createObjectURL(file);
    setDesktopFilePreview(objectUrl);
    setDesktopMediaUrl(objectUrl);
    setAdUploadMediaUrl(objectUrl);
    setAdUploadFilePreview(objectUrl);

    if (!adUploadTitle) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setAdUploadTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const handleDesktopFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processDesktopAdFile(file);
    }
    // Clear input value so re-selecting the same file will trigger onChange
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleDesktopDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDesktopDragging(true);
  };

  const handleDesktopDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDesktopDragging(false);
  };

  const handleDesktopDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDesktopDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processDesktopAdFile(file);
    }
  };

  const handleAdFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleDesktopFileChange(e);
  };

  const validateForm = (): { isValid: boolean; errors: typeof fieldErrors; errorMsg: string } => {
    const errors: typeof fieldErrors = {};
    let errorMsg = '';

    // 1. Title
    if (!adUploadTitle.trim()) {
      errors.title = 'Ad campaign title is required.';
      if (!errorMsg) errorMsg = 'Please enter an ad campaign title.';
    }

    // 2. Advertiser
    if (!adUploadAdvertiser.trim()) {
      errors.advertiser = 'Advertiser brand name is required.';
      if (!errorMsg) errorMsg = 'Please enter the advertiser brand name.';
    }

    // 3. Media Version Validation
    const effectiveDesktop = (desktopMediaUrl.trim() || desktopFilePreview || adUploadMediaUrl.trim() || adUploadFilePreview || '').trim();

    if (!effectiveDesktop) {
      errors.desktopMediaUrl = 'Please upload a desktop (16:9) video file or provide a media URL.';
      if (!errorMsg) errorMsg = 'Please provide a Desktop Version (16:9) ad video.';
    } else if (!effectiveDesktop.startsWith('blob:') && !isValidHttpUrl(effectiveDesktop)) {
      errors.desktopMediaUrl = 'Desktop Media URL must start with http:// or https://';
      if (!errorMsg) errorMsg = 'Desktop Media URL is invalid.';
    }

    // 4. Target / Landing Page URL
    if (!adUploadTargetUrl.trim()) {
      errors.targetUrl = 'Landing page URL is required.';
      if (!errorMsg) errorMsg = 'Please provide a target landing page URL.';
    } else if (!isValidHttpUrl(adUploadTargetUrl.trim())) {
      errors.targetUrl = 'Target URL must be a valid web address starting with http:// or https:// (e.g. https://videx.news)';
      if (!errorMsg) errorMsg = 'Invalid Target URL. Please include http:// or https:// (e.g., https://example.com)';
    }

    // 5. Campaign Budget
    if (!adUploadBudget.trim()) {
      errors.budget = 'Campaign budget is required.';
      if (!errorMsg) errorMsg = 'Please enter a numeric campaign budget.';
    } else if (!isValidBudgetNumber(adUploadBudget)) {
      errors.budget = 'Campaign budget must be a positive numeric value (e.g., 5000 or 15000.50).';
      if (!errorMsg) errorMsg = 'Campaign budget must be a numeric value greater than 0.';
    }

    // 6. Daily Budget (Optional)
    if (adUploadDailyBudget.trim() && !isValidBudgetNumber(adUploadDailyBudget)) {
      errors.dailyBudget = 'Daily budget must be a positive numeric value (e.g., 500).';
      if (!errorMsg) errorMsg = 'Daily budget must be a valid numeric amount.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      errorMsg,
    };
  };

  const handleSaveUploadedAd = (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedFields({
      title: true,
      advertiser: true,
      desktopMediaUrl: true,
      targetUrl: true,
      budget: true,
      dailyBudget: true,
    });

    const validation = validateForm();
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setAdUploadError(validation.errorMsg);
      setAdModalMode('form');
      return;
    }

    const effectiveDesktop = (desktopMediaUrl.trim() || desktopFilePreview || '').trim();
    const primaryMedia = (effectiveDesktop || adUploadMediaUrl.trim() || adUploadFilePreview || '');

    // Clean currency inputs by removing all non-numeric characters before submission
    const cleanBudget = cleanCurrencyToNumber(adUploadBudget);
    const cleanDailyBudget = adUploadDailyBudget.trim() ? cleanCurrencyToNumber(adUploadDailyBudget) : undefined;

    const adData: VidexAd = {
      id: adUploadId || `custom-ad-${Date.now()}`,
      title: adUploadTitle.trim(),
      advertiser: adUploadAdvertiser.trim() || 'Featured Advertiser',
      category: adUploadCategory,
      mediaUrl: primaryMedia,
      desktopMediaUrl: effectiveDesktop || primaryMedia,
      targetDevice: 'desktop',
      type: desktopMediaType || 'video',
      aspectRatio: '16:9',
      duration: adUploadDuration,
      targetUrl: adUploadTargetUrl.trim(),
      isActive: adUploadIsActive,
      isFreeAd: false,
      budget: cleanBudget,
      dailyBudget: cleanDailyBudget,
      currency: adUploadCurrency,
      badge: adUploadBadge.trim() || 'SPONSORED',
      ctaText: adUploadCtaText.trim() || 'Learn More',
      discountCode: adUploadDiscountCode.trim() || undefined,
      description: adUploadDescription.trim() || undefined,
      rating: 4.9,
    };

    const stored = getStoredVidexAds();
    let updated: VidexAd[];
    if (adUploadId) {
      updated = stored.map((a) => (a.id === adUploadId ? { ...adData } : a));
    } else {
      updated = [adData, ...stored];
    }
    
    saveStoredVidexAds(updated);
    if (onAdSaved) {
      onAdSaved(adData);
    }
    onClose();
  };

  const formatSeconds = (sec: number) => {
    if (isNaN(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activeDesktopMedia =
    desktopFilePreview ||
    (desktopMediaUrl && desktopMediaUrl.trim() ? desktopMediaUrl.trim() : null) ||
    (adUploadAspectRatio === '16:9' ? (adUploadFilePreview || (adUploadMediaUrl && adUploadMediaUrl.trim() ? adUploadMediaUrl.trim() : null)) : null) ||
    SAMPLE_DESKTOP_PRESETS[0].url;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-4xl xl:max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header with Mode Switcher */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50/70 dark:bg-zinc-900/70 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
              {adModalMode === 'preview' ? <Tv className="w-4.5 h-4.5" /> : <Upload className="w-4.5 h-4.5" />}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                {adModalMode === 'preview' 
                  ? (previewTab === 'feed' ? 'Feed Ad Preview Mode' : 'In-Player Ad Preview Mode') 
                  : (adUploadId ? 'Edit Advertisement' : 'Upload Advertisement')}
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                  {adModalMode === 'preview' ? (previewTab === 'feed' ? 'Feed Simulation' : 'Live Simulation') : 'Campaign Setup'}
                </span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {adModalMode === 'preview' 
                  ? (previewTab === 'feed'
                      ? 'See how your sponsored card appears in the Videx news and video feed before submitting'
                      : 'Experience how viewers will see and interact with this ad during video playback')
                  : 'Configure media, advertiser branding, call-to-action, and targeted category'}
              </p>
            </div>
          </div>

          {/* Mode Toggle Tabs */}
          <div className="flex items-center gap-2">
            <div className="bg-zinc-200/80 dark:bg-zinc-800 p-1 rounded-xl flex items-center text-xs font-bold">
              <button
                type="button"
                id="btn-modal-mode-edit"
                onClick={() => setAdModalMode('form')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  adModalMode === 'form'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Edit
              </button>
              <button
                type="button"
                id="btn-modal-mode-preview"
                onClick={() => {
                  setPreviewTab('feed');
                  setModalPreviewTimeLeft(adUploadDuration);
                  setModalPreviewPlaying(true);
                  setAdModalMode('preview');
                }}
                className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  adModalMode === 'preview'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
                title="Preview how ad appears before submitting"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                setAdUploadError('');
                setAdModalMode('form');
              }}
              className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PREVIEW MODE CONTENT */}
        {adModalMode === 'preview' ? (
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1 bg-zinc-950/20">
            {/* Simulation Control Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-100 dark:bg-zinc-800/80 p-2.5 rounded-2xl text-xs font-semibold">
              {/* Left: Preview Mode Switcher (Feed Card vs In-Player) */}
              <div className="flex items-center gap-1.5 bg-zinc-200/80 dark:bg-zinc-900/70 p-1 rounded-xl">
                <button
                  type="button"
                  id="btn-preview-tab-feed"
                  onClick={() => setPreviewTab('feed')}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-bold ${
                    previewTab === 'feed'
                      ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <span>Feed Appearance</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                    Feed Card
                  </span>
                </button>

                <button
                  type="button"
                  id="btn-preview-tab-player"
                  onClick={() => setPreviewTab('player')}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-bold ${
                    previewTab === 'player'
                      ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>In-Player Video Ad</span>
                </button>
              </div>

              {/* Right: Layout & Playback controls depending on tab */}
              {previewTab === 'feed' ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-white dark:bg-zinc-700/80 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-600">
                    <button
                      type="button"
                      id="btn-feed-layout-grid"
                      onClick={() => setFeedPreviewLayout('grid')}
                      className={`px-2.5 py-1 rounded-lg transition-all text-xs flex items-center gap-1 cursor-pointer font-semibold ${
                        feedPreviewLayout === 'grid'
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                      title="Feed Grid View (3 Columns)"
                    >
                      <LayoutGrid className="w-3 h-3" />
                      <span>Grid</span>
                    </button>
                    <button
                      type="button"
                      id="btn-feed-layout-row"
                      onClick={() => setFeedPreviewLayout('row')}
                      className={`px-2.5 py-1 rounded-lg transition-all text-xs flex items-center gap-1 cursor-pointer font-semibold ${
                        feedPreviewLayout === 'row'
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                      title="Compact Feed List / Row View"
                    >
                      <List className="w-3 h-3" />
                      <span>Row List</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFeedPreviewMuted(!feedPreviewMuted)}
                    className="px-2.5 py-1 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-xl text-zinc-800 dark:text-zinc-200 shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    title={feedPreviewMuted ? 'Unmute video audio' : 'Mute video audio'}
                  >
                    {feedPreviewMuted ? <VolumeX className="w-3.5 h-3.5 text-zinc-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-500" />}
                    <span>{feedPreviewMuted ? 'Muted' : 'Audio On'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalPreviewPlaying(!modalPreviewPlaying)}
                    className="px-2.5 py-1.5 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-lg text-zinc-800 dark:text-zinc-200 shadow-2xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {modalPreviewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{modalPreviewPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setModalPreviewTimeLeft(adUploadDuration);
                      setModalPreviewPlaying(true);
                    }}
                    className="px-2.5 py-1.5 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-lg text-zinc-800 dark:text-zinc-200 shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    title="Restart Ad playback simulation"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalPreviewMuted(!modalPreviewMuted)}
                    className="p-1.5 bg-white dark:bg-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-600 rounded-lg text-zinc-800 dark:text-zinc-200 shadow-2xs cursor-pointer"
                    title={modalPreviewMuted ? 'Unmute Audio' : 'Mute Audio'}
                  >
                    {modalPreviewMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFullDesktopPlaying(true);
                      setFullDesktopCountdown(adUploadDuration);
                      setShowFullDesktopPreviewModal(true);
                    }}
                    className="px-2.5 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer ml-1"
                    title="Open full 16:9 widescreen cinema preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Full 16:9</span>
                  </button>
                </div>
              )}
            </div>

            {/* FEED PREVIEW MODE CONTENT */}
            {previewTab === 'feed' ? (
              <div className="space-y-4">
                {/* Live Context Header Banner */}
                <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/40 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                    <span className="font-bold text-blue-950 dark:text-blue-200">
                      Live Feed Placement Simulation:
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      This shows how your sponsored ad card renders in the Videx news feed before submission.
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md font-mono font-bold bg-white dark:bg-zinc-800 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px]">
                    Category: {adUploadCategory}
                  </span>
                </div>

                {/* Simulated Feed Environment */}
                {feedPreviewLayout === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-3.5 sm:p-5 bg-zinc-100/70 dark:bg-zinc-900/70 rounded-3xl border border-zinc-200 dark:border-zinc-800">
                    {/* Story Card 1 (Context) */}
                    <div className="rounded-2xl overflow-hidden bg-white dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 opacity-60 hover:opacity-100 transition-opacity flex flex-col">
                      <div className="relative aspect-video bg-black overflow-hidden">
                        <img
                          src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80"
                          alt="Silicon Tech Report"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/75 text-white backdrop-blur-md">
                          Technology
                        </div>
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-black/80 text-white">
                          14:20
                        </div>
                      </div>
                      <div className="p-3 flex flex-col flex-1">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
                          Quantum Computing Clusters Deploy Next-Gen Neural Acceleration
                        </h4>
                        <p className="text-[11px] text-zinc-500 mt-1">Videx Tech Report</p>
                        <p className="text-[11px] text-zinc-400 mt-auto pt-1 font-medium">142K views · 3 hours ago</p>
                      </div>
                    </div>

                    {/* Story Card 2: YOUR SPONSORED AD CARD (Highlighted in Feed) */}
                    <div className="rounded-2xl overflow-hidden bg-white dark:bg-zinc-800 border-2 border-blue-500 shadow-xl shadow-blue-500/10 flex flex-col relative ring-2 ring-blue-500/20 group/feedcard">
                      {/* Top Gradient Ribbon */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 z-30" />

                      {/* 16:9 Media Preview */}
                      <div className="relative aspect-video bg-black overflow-hidden">
                        {(() => {
                          const mediaToPlay = desktopMediaUrl.trim() || desktopFilePreview || adUploadMediaUrl.trim() || adUploadFilePreview;
                          return mediaToPlay ? (
                            <video
                              src={mediaToPlay}
                              autoPlay
                              muted={feedPreviewMuted}
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-400 p-4 text-center">
                              <ImageIcon className="w-8 h-8 mb-1 opacity-50" />
                              <p className="text-xs font-semibold">No media selected</p>
                            </div>
                          );
                        })()}

                        {/* Badges on Thumbnail */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap z-20">
                          <span className="px-2 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 text-black font-black text-[10px] rounded-md tracking-wider uppercase shadow-md flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 fill-current" />
                            SPONSORED
                          </span>
                          {adUploadBadge && (
                            <span className="px-1.5 py-0.5 bg-blue-600 text-white font-black text-[10px] rounded-md tracking-wider uppercase shadow-xs">
                              {adUploadBadge}
                            </span>
                          )}
                        </div>

                        {/* Bottom Overlay on Media */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2.5 pt-6 flex items-end justify-between gap-2 z-20">
                          <span className="text-white text-[11px] font-semibold drop-shadow-md truncate">
                            {adUploadCategory}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-black/80 text-amber-300 border border-amber-500/30">
                            Ad · {adUploadDuration}s
                          </span>
                        </div>
                      </div>

                      {/* Content Below Thumbnail */}
                      <div className="p-3.5 flex flex-col flex-1">
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 line-clamp-2 leading-snug">
                          {adUploadTitle || 'Featured Advertiser Campaign'}
                        </h4>

                        {/* Brand & Verified Badge */}
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <div className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center">
                            {(adUploadAdvertiser || 'A').charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                            {adUploadAdvertiser || 'Featured Brand'}
                          </span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="text-xs text-amber-500 font-bold ml-auto shrink-0">
                            ★ 4.9
                          </span>
                        </div>

                        {/* Description snippet */}
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                          {adUploadDescription || 'Experience premium tailored solutions and discover curated offers directly on Videx News.'}
                        </p>

                        {/* Promo code badge if present */}
                        {adUploadDiscountCode && (
                          <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-bold rounded-lg w-fit">
                            <span>Code:</span>
                            <span className="tracking-wider">{adUploadDiscountCode}</span>
                          </div>
                        )}

                        {/* Call-to-Action Link Button */}
                        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-700/60 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-zinc-400 truncate max-w-[120px]">
                            {(() => {
                              try {
                                return new URL(adUploadTargetUrl || 'https://videx.news').hostname;
                              } catch {
                                return 'videx.news';
                              }
                            })()}
                          </span>
                          <a
                            href={adUploadTargetUrl || 'https://videx.news'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer shrink-0"
                          >
                            <span>{adUploadCtaText || 'Visit Site'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Story Card 3 (Context) */}
                    <div className="rounded-2xl overflow-hidden bg-white dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 opacity-60 hover:opacity-100 transition-opacity flex flex-col">
                      <div className="relative aspect-video bg-black overflow-hidden">
                        <img
                          src="https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80"
                          alt="Global Economy News"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/75 text-white backdrop-blur-md">
                          Finance
                        </div>
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-black/80 text-white">
                          09:15
                        </div>
                      </div>
                      <div className="p-3 flex flex-col flex-1">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
                          Central Banks Formulate Unified Cross-Border Liquidity Framework
                        </h4>
                        <p className="text-[11px] text-zinc-500 mt-1">Videx Financial Weekly</p>
                        <p className="text-[11px] text-zinc-400 mt-auto pt-1 font-medium">89K views · 6 hours ago</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Compact Row / List Feed Layout */
                  <div className="space-y-3 p-3.5 sm:p-5 bg-zinc-100/70 dark:bg-zinc-900/70 rounded-3xl border border-zinc-200 dark:border-zinc-800">
                    <div className="p-3.5 bg-white dark:bg-zinc-800 rounded-2xl border-2 border-blue-500 shadow-xl flex flex-col sm:flex-row gap-4">
                      <div className="relative aspect-video sm:w-64 sm:shrink-0 rounded-xl overflow-hidden bg-black">
                        {(() => {
                          const mediaToPlay = desktopMediaUrl.trim() || desktopFilePreview || adUploadMediaUrl.trim() || adUploadFilePreview;
                          return mediaToPlay ? (
                            <video
                              src={mediaToPlay}
                              autoPlay
                              muted={feedPreviewMuted}
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-400 text-xs">
                              No Media
                            </div>
                          );
                        })()}
                        <div className="absolute top-2 left-2">
                          <span className="px-2 py-0.5 bg-amber-500 text-black font-black text-[10px] rounded uppercase shadow-sm">
                            SPONSORED
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between flex-1 min-w-0">
                        <div>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                              {adUploadCategory}
                            </span>
                            {adUploadBadge && (
                              <span className="px-1.5 py-0.2 bg-blue-600 text-white font-bold text-[10px] rounded uppercase">
                                {adUploadBadge}
                              </span>
                            )}
                            <span className="text-xs font-bold text-zinc-500 ml-auto">
                              Sponsored by {adUploadAdvertiser || 'Featured Brand'}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
                            {adUploadTitle || 'Featured Advertiser Campaign'}
                          </h4>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                            {adUploadDescription || 'Experience premium tailored solutions directly on Videx News.'}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-700/60">
                          <span className="text-xs font-mono text-zinc-400 truncate">
                            Target: {adUploadTargetUrl || 'https://videx.news'}
                          </span>
                          <a
                            href={adUploadTargetUrl || 'https://videx.news'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{adUploadCtaText || 'Visit Site'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* IN-PLAYER VIDEO PLAYER AD SIMULATION */
              <div className="space-y-4">
                {/* Simulated Video Player Stage */}
                <div className={`mx-auto transition-all ${modalPreviewDevice === 'mobile' ? 'max-w-xs' : 'w-full'}`}>
                  <div className={`relative ${modalPreviewDevice === 'mobile' ? 'aspect-[9/16]' : 'aspect-video'} w-full bg-black rounded-2xl overflow-hidden shadow-2xl border border-zinc-700/60 group select-none`}>
                    {/* Active Media layer according to preview device */}
                    {(() => {
                      const mediaToPlay = desktopMediaUrl.trim() || desktopFilePreview || adUploadMediaUrl.trim() || adUploadFilePreview;
                      
                      return mediaToPlay ? (
                        <video
                          key={mediaToPlay + modalPreviewDevice}
                          src={mediaToPlay}
                          autoPlay={modalPreviewPlaying}
                          muted={modalPreviewMuted}
                          loop
                          playsInline
                          className={`w-full h-full ${modalPreviewDevice === 'mobile' ? 'object-cover' : 'object-cover'}`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-400 p-6 text-center">
                          <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
                          <p className="text-sm font-semibold">
                            No {modalPreviewDevice === 'mobile' ? 'Mobile (9:16)' : 'Desktop (16:9)'} media attached
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">Switch to "Edit" tab and insert a {modalPreviewDevice} version creative</p>
                        </div>
                      );
                    })()}

                    {/* Top Left Videx Ads Badge */}
                    <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-lg text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                      <span>{adUploadCategory || 'Real Estate'}</span>
                      <span className="text-xs text-zinc-400 font-normal">
                        (Desktop 16:9)
                      </span>
                    </div>

                    {/* Top Right Countdown Timer Badge */}
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full text-white font-black text-xs flex items-center gap-1.5 border border-amber-500/40 shadow-xl">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                      <span className="text-amber-300">Ad · {modalPreviewTimeLeft}s</span>
                    </div>

                    {/* Simulated Player Overlay: Advertiser Details Box */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3 pointer-events-none">
                      <div className="bg-black/85 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-white/15 text-white max-w-md shadow-2xl pointer-events-auto">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          {adUploadBadge && (
                            <span className="px-2 py-0.5 bg-blue-600 text-white font-black text-xs rounded-md tracking-wider uppercase shadow-xs">
                              {adUploadBadge}
                            </span>
                          )}
                          <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                            ★ 4.9 Rating
                          </span>
                          {adUploadDiscountCode && (
                            <span className="px-2 py-0.5 bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 font-mono text-xs rounded-md font-bold">
                              Code: {adUploadDiscountCode}
                            </span>
                          )}
                        </div>

                        <h4 className="font-extrabold text-sm sm:text-base leading-tight mb-0.5 text-white line-clamp-1">
                          {adUploadTitle || 'Featured Advertiser Campaign'}
                        </h4>
                        <p className="text-xs text-zinc-300 mb-2.5 line-clamp-1">
                          Sponsored by <span className="font-semibold text-white">{adUploadAdvertiser || 'Featured Brand'}</span>
                        </p>

                        {adUploadDescription && (
                          <p className="text-xs text-zinc-400 mb-2 line-clamp-2">
                            {adUploadDescription}
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <a
                            href={adUploadTargetUrl || 'https://videx.news'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-lg transition-all shadow-md flex items-center justify-center gap-1.5 text-center shrink-0 active:scale-95"
                          >
                            <span>{adUploadCtaText || 'Visit Site'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      {/* Interactive Simulated Skip Button */}
                      <div className="pointer-events-auto shrink-0">
                        {modalPreviewTimeLeft <= adUploadDuration - 5 ? (
                          <button
                            type="button"
                            id="btn-skip-ads"
                            onClick={() => {
                              setModalPreviewTimeLeft(0);
                            }}
                            className="px-3 py-1.5 bg-black/80 hover:bg-black text-white text-xs font-bold rounded-lg border border-white/20 transition-all flex items-center gap-1 cursor-pointer shadow-lg active:scale-95"
                            title="Skip Ads"
                          >
                            <span>Skip Ads</span>
                            <FastForward className="w-3 h-3" />
                          </button>
                        ) : (
                          <div className="px-3 py-1.5 bg-black/70 text-zinc-400 text-xs font-bold rounded-lg border border-white/10 backdrop-blur-md">
                            Skip in {modalPreviewTimeLeft - (adUploadDuration - 5)}s
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preview Verification Confirmation Box */}
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Ad verified: Target URL (<span className="font-mono font-semibold">{adUploadTargetUrl || 'https://videx.news'}</span>) and Campaign Budget (<span className="font-bold">${cleanCurrencyToNumber(adUploadBudget || 5000).toLocaleString()}</span>) are validated.
                </span>
              </div>
            </div>

            {/* Action Buttons in Preview Mode */}
            <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
              <button
                type="button"
                id="btn-preview-back-to-edit"
                onClick={() => setAdModalMode('form')}
                className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Back to Edit Settings</span>
              </button>

              <div className="flex items-center gap-2">
                {previewTab === 'feed' ? (
                  <button
                    type="button"
                    onClick={() => setPreviewTab('player')}
                    className="px-3.5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Tv className="w-3.5 h-3.5 text-blue-500" />
                    <span>Switch to In-Player View</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPreviewTab('feed')}
                    className="px-3.5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-blue-500" />
                    <span>Switch to Feed View</span>
                  </button>
                )}

                <button
                  type="button"
                  id="btn-preview-publish-ad"
                  onClick={handleSaveUploadedAd}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Publish Advertisement</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* FORM MODE CONTENT */
          <form onSubmit={handleSaveUploadedAd} className="p-5 sm:p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
            {adUploadError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{adUploadError}</span>
              </div>
            )}

            {/* CAMPAIGN CREATIVE SETUP */}
            <div className="p-5 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 dark:from-blue-950/20 dark:to-zinc-900 border border-blue-200/80 dark:border-blue-900/40 rounded-3xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-lg shadow-blue-500/20">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Desktop Video Creative (16:9 Widescreen)
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Upload your high-definition 16:9 landscape video for desktop news players
                    </p>
                  </div>
                </div>



                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Direct Upload File Button in Header */}
                      <button
                        type="button"
                        id="btn-desktop-ad-upload-header"
                        onClick={() => desktopFileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
                        title="Upload 16:9 desktop video or image"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Ad</span>
                      </button>

                      {/* Preview Creative in Feed Button */}
                      <button
                        type="button"
                        id="btn-desktop-preview-feed"
                        onClick={() => {
                          setPreviewTab('feed');
                          setModalPreviewTimeLeft(adUploadDuration);
                          setModalPreviewPlaying(true);
                          setAdModalMode('preview');
                        }}
                        className="px-2.5 py-1.5 bg-white dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-zinc-700 border border-blue-200 dark:border-zinc-700 rounded-lg text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                        title="Preview how this creative looks in the feed"
                      >
                        <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span>Preview in Feed</span>
                      </button>

                      {/* Desktop Presets Inserter */}
                      <div className="relative group">
                        <button
                          type="button"
                          className="px-2.5 py-1.5 bg-white dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-zinc-700 border border-blue-200 dark:border-zinc-700 rounded-lg text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                        >
                          <Monitor className="w-3.5 h-3.5 text-blue-600" />
                          <span>Insert Sample</span>
                        </button>
                        <div className="hidden group-hover:block absolute right-0 top-full mt-1 z-30 w-64 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-xl p-1.5 space-y-1">
                          <div className="text-xs font-bold text-zinc-400 px-2 py-1 uppercase">Sample 16:9 Desktop Creatives</div>
                          {SAMPLE_DESKTOP_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleInsertDesktopPreset(preset)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/60 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex flex-col gap-0.5 cursor-pointer transition-colors"
                            >
                              <span className="font-bold text-blue-600 dark:text-blue-400">{preset.name}</span>
                              <span className="text-xs text-zinc-400">{preset.category}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

              {/* DESKTOP VERSION MEDIA BOX */}
              <div className="p-4 bg-white/50 dark:bg-white/5 backdrop-blur-md border border-zinc-200/50 dark:border-zinc-700/50 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">
                        Desktop Video Creative (16:9 Widescreen) *
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFullDesktopPlaying(true);
                          setFullDesktopCountdown(adUploadDuration);
                          setShowFullDesktopPreviewModal(true);
                        }}
                        className="px-2.5 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
                        title="Open full 16:9 widescreen cinema preview"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Full 16:9 Preview</span>
                      </button>
                      <span className="text-xs font-bold px-2 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-md">
                        16:9 Landscape
                      </span>
                    </div>
                  </div>

                  {/* Hidden file input controlled by button & dropzone */}
                  <input
                    ref={desktopFileInputRef}
                    type="file"
                    accept="video/*,image/*,.mp4,.webm,.mov,.mkv,.png,.jpg,.jpeg,.webp"
                    onChange={handleDesktopFileChange}
                    className="hidden"
                  />

                  {/* Interactive Dropzone / Creative Preview for Desktop 16:9 */}
                  {desktopFilePreview ? (
                    <div className="space-y-3 p-3.5 bg-white/70 dark:bg-zinc-900/60 border border-blue-200/80 dark:border-blue-900/40 rounded-2xl">
                      <div
                        className="relative aspect-video w-full max-h-44 bg-black rounded-xl overflow-hidden shadow-inner group/preview cursor-pointer"
                        onClick={() => {
                          setFullDesktopPlaying(true);
                          setFullDesktopCountdown(adUploadDuration);
                          setShowFullDesktopPreviewModal(true);
                        }}
                        title="Click to view full cinema mode"
                      >
                        {desktopMediaType === 'image' ? (
                          <img src={desktopFilePreview} alt="Desktop Creative Preview" className="w-full h-full object-cover" />
                        ) : (
                          <video src={desktopFilePreview} autoPlay muted loop playsInline className="w-full h-full object-cover" />
                        )}
                        <div className="absolute top-2 right-2 px-2.5 py-0.5 bg-black/75 backdrop-blur-md rounded text-white font-bold text-xs uppercase flex items-center gap-1">
                          <Monitor className="w-3 h-3 text-blue-400" />
                          <span>16:9 Desktop</span>
                        </div>
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/preview:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-white z-20">
                          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-lg">
                            <Maximize2 className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-bold">Click for Full 16:9 Cinema Preview</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 min-w-0">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span className="truncate max-w-xs">{desktopFileName || 'Desktop creative loaded'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Working Upload Ad Button */}
                          <button
                            type="button"
                            id="btn-desktop-ad-upload-change"
                            onClick={() => desktopFileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                            title="Upload new video or image for this ad"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Ad</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setFullDesktopPlaying(true);
                              setFullDesktopCountdown(adUploadDuration);
                              setShowFullDesktopPreviewModal(true);
                            }}
                            className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Maximize2 className="w-3.5 h-3.5 text-blue-500" />
                            <span>Cinema Mode</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDesktopFilePreview(null);
                              setDesktopFileName('');
                              setDesktopMediaUrl('');
                              setAdUploadMediaUrl('');
                              setAdUploadFilePreview(null);
                            }}
                            className="p-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg cursor-pointer transition-colors"
                            title="Remove creative"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Dropzone & Primary Upload Button when no file loaded */
                    <div
                      onDragOver={handleDesktopDragOver}
                      onDragLeave={handleDesktopDragLeave}
                      onDrop={handleDesktopDrop}
                      onClick={() => desktopFileInputRef.current?.click()}
                      className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                        isDesktopDragging
                          ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 ring-4 ring-blue-500/20'
                          : 'border-zinc-300/80 dark:border-zinc-700/80 hover:border-blue-500 bg-white/50 dark:bg-black/25'
                      }`}
                    >
                      <div className="py-2 space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto group-hover:scale-105 transition-transform shadow-xs">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-zinc-900 dark:text-white">
                            Upload 16:9 Desktop Video Creative
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                            Drag and drop your 16:9 video or image ad file, or click below to browse
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            MP4, WebM, MOV, MKV, PNG, JPG (16:9 Landscape format)
                          </p>
                        </div>

                        <div className="pt-2 flex items-center justify-center gap-2.5 flex-wrap">
                          {/* PRIMARY AD UPLOAD BUTTON */}
                          <button
                            type="button"
                            id="btn-desktop-ad-upload"
                            onClick={(e) => {
                              e.stopPropagation();
                              desktopFileInputRef.current?.click();
                            }}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer"
                          >
                            <Upload className="w-4 h-4" />
                            <span>Upload Ad File</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInsertDesktopPreset(SAMPLE_DESKTOP_PRESETS[0]);
                            }}
                            className="px-3.5 py-2 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>Use Sample Ad (16:9)</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFullDesktopPlaying(true);
                              setFullDesktopCountdown(adUploadDuration);
                              setShowFullDesktopPreviewModal(true);
                            }}
                            className="px-3 py-2 text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Preview Mode</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}




            </div>
          </div>

          {/* Title and Advertiser */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Ad Title / Campaign Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sobha Luxury Golf Villas"
                  value={adUploadTitle}
                  onBlur={() => markTouched('title')}
                  onChange={(e) => {
                    setAdUploadTitle(e.target.value);
                    if (touchedFields.title) {
                      if (!e.target.value.trim()) {
                        setFieldErrors((prev) => ({ ...prev, title: 'Campaign title is required.' }));
                      } else {
                        setFieldErrors((prev) => ({ ...prev, title: undefined }));
                      }
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none transition-all ${
                    touchedFields.title && fieldErrors.title
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
                {touchedFields.title && fieldErrors.title && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{fieldErrors.title}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Advertiser Brand Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sobha Developers"
                  value={adUploadAdvertiser}
                  onBlur={() => markTouched('advertiser')}
                  onChange={(e) => {
                    setAdUploadAdvertiser(e.target.value);
                    if (touchedFields.advertiser) {
                      if (!e.target.value.trim()) {
                        setFieldErrors((prev) => ({ ...prev, advertiser: 'Advertiser name is required.' }));
                      } else {
                        setFieldErrors((prev) => ({ ...prev, advertiser: undefined }));
                      }
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none transition-all ${
                    touchedFields.advertiser && fieldErrors.advertiser
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
                {touchedFields.advertiser && fieldErrors.advertiser && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{fieldErrors.advertiser}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Category, Format, Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-blue-500" />
                    <span>Ad Category *</span>
                  </span>
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Targeted</span>
                </label>
                <select
                  value={adUploadCategory}
                  onChange={(e) => setAdUploadCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <optgroup label="Core & Regional">
                    <option value="Tech">Tech & Software (AI, Gadgets, Coding)</option>
                    <option value="Local Business">Local Business & Services (City, Regional)</option>
                    <option value="Events">Events & Entertainment (Summits, Live, Sports)</option>
                  </optgroup>
                  <optgroup label="Properties & Finance">
                    <option value="Real Estate & Luxury">Real Estate & Luxury (Villas, Penthouses)</option>
                    <option value="FinTech & Banking">FinTech & Banking (Crypto, Stocks, Wealth)</option>
                    <option value="Automotive & EV">Automotive & EV (Electric Cars, Mobility)</option>
                  </optgroup>
                  <optgroup label="Creative & Digital">
                    <option value="Design & AI">Design & Creative AI (AI Video, UI/UX, 3D)</option>
                    <option value="SaaS & Productivity">SaaS & Productivity (Cloud, CRM, Teams)</option>
                    <option value="Education & Courses">Education & Courses (EdTech, Degrees)</option>
                  </optgroup>
                  <optgroup label="Lifestyle & Commerce">
                    <option value="Travel & Stays">Travel & Hospitality (Resorts, Airlines)</option>
                    <option value="Food & Dining">Food & Dining (Restaurants, Gourmet)</option>
                    <option value="Healthcare & Wellness">Healthcare & Wellness (Hospitals, Fitness)</option>
                    <option value="Fashion & Sports">Fashion & Sports (Apparel, Luxury)</option>
                    <option value="E-Commerce">E-Commerce & Retail (Shopping Deals)</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Ad Duration
                </label>
                <select
                  value={adUploadDuration}
                  onChange={(e) => setAdUploadDuration(Number(e.target.value) as any)}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={10}>10 Seconds (Standard)</option>
                  <option value={15}>15 Seconds (Featured)</option>
                  <option value={20}>20 Seconds (Cinema Showcase)</option>
                </select>
              </div>
            </div>

            {/* Campaign Budget & Financial Settings (Validated Numeric Inputs) */}
            <div className="p-4 bg-gradient-to-br from-amber-50/60 to-orange-50/40 dark:from-amber-950/20 dark:to-zinc-900 border border-amber-200/70 dark:border-amber-900/40 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                  <DollarSign className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Campaign Budget & Delivery Allocation *</span>
                </div>
                {!adUploadIsFreeAd && (
                  <div className="flex items-center gap-1 bg-white dark:bg-zinc-900 p-0.5 rounded-lg border border-amber-200 dark:border-zinc-800 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setAdUploadCurrency('INR')}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                        adUploadCurrency === 'INR'
                          ? 'bg-amber-500 text-white shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      ₹ INR
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdUploadCurrency('USD')}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                        adUploadCurrency === 'USD'
                          ? 'bg-amber-500 text-white shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      $ USD
                    </button>
                  </div>
                )}
              </div>

              {/* Free Ad Selection Checkbox */}
              <div className="p-3 bg-white/80 dark:bg-zinc-800/80 rounded-xl border border-amber-200/50 dark:border-zinc-700 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="chk-is-free-ad"
                    checked={adUploadIsFreeAd}
                    onChange={(e) => {
                      const isFree = e.target.checked;
                      setAdUploadIsFreeAd(isFree);
                      if (isFree) {
                        setAdUploadBadge('FREE PROMO');
                        setFieldErrors((prev) => ({ ...prev, budget: undefined, dailyBudget: undefined }));
                      }
                    }}
                    className="mt-0.5 w-4 h-4 rounded text-amber-500 focus:ring-amber-400 dark:bg-zinc-700 cursor-pointer"
                  />
                  <div>
                    <label htmlFor="chk-is-free-ad" className="text-xs font-bold text-zinc-900 dark:text-zinc-100 cursor-pointer">
                      Free / Community Ad (Eligible for Saturday & Sunday 1-Week Promotion)
                    </label>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Free ads automatically activate every Saturday & Sunday and run active for 1 full week.
                    </p>
                  </div>
                </div>
                {adUploadIsFreeAd && (
                  <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs rounded-lg border border-emerald-300 shrink-0">
                    1-Week Free Tier
                  </span>
                )}
              </div>

              {!adUploadIsFreeAd ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Total Campaign Budget */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200">
                        Total Campaign Budget ({adUploadCurrency}) *
                      </label>
                      {isValidBudgetNumber(adUploadBudget) && (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                          <Check className="w-3 h-3" />
                          ${cleanCurrencyToNumber(adUploadBudget).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        required
                        placeholder="$5,000"
                        value={adUploadBudget}
                        onBlur={() => {
                          markTouched('budget');
                          if (adUploadBudget.trim()) {
                            setAdUploadBudget(formatCurrencyInput(adUploadBudget, '$'));
                          }
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          const formatted = cleanAndFormatCurrencyLive(val, '$');
                          setAdUploadBudget(formatted);
                          if (touchedFields.budget) {
                            if (!isValidBudgetNumber(formatted)) {
                              setFieldErrors((prev) => ({ ...prev, budget: 'Budget must be a numeric value greater than $0.' }));
                            } else {
                              setFieldErrors((prev) => ({ ...prev, budget: undefined }));
                            }
                          }
                        }}
                        className={`w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border rounded-xl text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none transition-all ${
                          touchedFields.budget && fieldErrors.budget
                            ? 'border-red-500 focus:ring-2 focus:ring-red-500 bg-red-50/20 dark:bg-red-950/20'
                            : 'border-amber-200 dark:border-zinc-700 focus:ring-2 focus:ring-amber-500'
                        }`}
                      />
                    </div>
                    {touchedFields.budget && fieldErrors.budget ? (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.budget}</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Auto-formats with '$' prefix and cleans non-numeric values on submit
                      </p>
                    )}
                  </div>

                  {/* Daily Spending Limit (Optional) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200">
                        Daily Spending Cap (Optional)
                      </label>
                      {adUploadDailyBudget.trim() && isValidBudgetNumber(adUploadDailyBudget) && (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                          <Check className="w-3 h-3" />
                          ${cleanCurrencyToNumber(adUploadDailyBudget).toLocaleString()}/day
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="$500"
                        value={adUploadDailyBudget}
                        onBlur={() => {
                          markTouched('dailyBudget');
                          if (adUploadDailyBudget.trim()) {
                            setAdUploadDailyBudget(formatCurrencyInput(adUploadDailyBudget, '$'));
                          }
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          const formatted = cleanAndFormatCurrencyLive(val, '$');
                          setAdUploadDailyBudget(formatted);
                          if (touchedFields.dailyBudget) {
                            if (formatted.trim() && formatted !== '$' && !isValidBudgetNumber(formatted)) {
                              setFieldErrors((prev) => ({ ...prev, dailyBudget: 'Daily budget must be a numeric value.' }));
                            } else {
                              setFieldErrors((prev) => ({ ...prev, dailyBudget: undefined }));
                            }
                          }
                        }}
                        className={`w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border rounded-xl text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none transition-all ${
                          touchedFields.dailyBudget && fieldErrors.dailyBudget
                            ? 'border-red-500 focus:ring-2 focus:ring-red-500 bg-red-50/20 dark:bg-red-950/20'
                            : 'border-amber-200 dark:border-zinc-700 focus:ring-2 focus:ring-amber-500'
                        }`}
                      />
                    </div>
                    {touchedFields.dailyBudget && fieldErrors.dailyBudget ? (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.dailyBudget}</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Estimated daily pacing limit
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <strong>Free Tier Campaign:</strong> Zero budget required. Automatically activated every Saturday & Sunday for 1 full week.
                  </span>
                </div>
              )}

              {/* Campaign Delivery Status Toggle */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-white">
                    <span>Initial Campaign Status:</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      adUploadIsActive 
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}>
                      {adUploadIsActive ? 'Active (Eligible for video playback)' : 'Paused (Draft mode)'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    When active, this ad will be rechecked and displayed before targeted videos
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdUploadIsActive(!adUploadIsActive)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    adUploadIsActive ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  role="switch"
                  aria-checked={adUploadIsActive}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      adUploadIsActive ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Dynamic Targeted Ad Serving Guide Card */}
            {(() => {
              const currentCategoryDef = AD_TARGET_CATEGORIES.find(
                (cat) => cat.id.toLowerCase() === adUploadCategory.toLowerCase() || cat.name.toLowerCase() === adUploadCategory.toLowerCase()
              ) || AD_TARGET_CATEGORIES[0];
              return (
                <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-300">
                      <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Targeted Ad Serving Rule:</span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-200/60 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 text-xs font-black">
                        {currentCategoryDef.name}
                      </span>
                    </div>
                    <span className="text-xs uppercase font-mono font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                      {currentCategoryDef.group}
                    </span>
                  </div>
                  <p className="text-xs text-blue-800/90 dark:text-blue-300/90 leading-relaxed">
                    {currentCategoryDef.targetAudience}
                  </p>
                  <div className="flex items-center gap-1 flex-wrap pt-0.5">
                    <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Contextual Keywords:</span>
                    {currentCategoryDef.keywords.slice(0, 6).map((kw, ki) => (
                      <span
                        key={ki}
                        className="px-1.5 py-0.5 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 rounded text-xs font-mono border border-blue-100 dark:border-blue-900/50"
                      >
                        {kw.replace(/^#/, '')}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Target URL and CTA text (Validated URLs) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5 text-blue-500" />
                    <span>Landing Page / Target URL *</span>
                  </label>
                  {adUploadTargetUrl && (
                    <span className={`text-xs font-semibold flex items-center gap-1 ${
                      isValidHttpUrl(adUploadTargetUrl) ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                    }`}>
                      {isValidHttpUrl(adUploadTargetUrl) ? (
                        <>
                          <Check className="w-3 h-3" /> Valid URL
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> Invalid URL
                        </>
                      )}
                    </span>
                  )}
                </div>
                <input
                  type="url"
                  required
                  placeholder="https://example.com/offer"
                  value={adUploadTargetUrl}
                  onBlur={() => markTouched('targetUrl')}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAdUploadTargetUrl(val);
                    if (touchedFields.targetUrl) {
                      if (!val.trim()) {
                        setFieldErrors((prev) => ({ ...prev, targetUrl: 'Landing page URL is required.' }));
                      } else if (!isValidHttpUrl(val)) {
                        setFieldErrors((prev) => ({ ...prev, targetUrl: 'URL must start with http:// or https:// (e.g. https://example.com)' }));
                      } else {
                        setFieldErrors((prev) => ({ ...prev, targetUrl: undefined }));
                      }
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none transition-all ${
                    touchedFields.targetUrl && fieldErrors.targetUrl
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500 bg-red-50/30 dark:bg-red-950/20'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
                {touchedFields.targetUrl && fieldErrors.targetUrl ? (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{fieldErrors.targetUrl}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-zinc-400">
                    Must start with http:// or https:// (e.g. https://videx.news/deal)
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Call-to-Action (CTA) Text
                </label>
                <input
                  type="text"
                  placeholder="e.g. Visit Site, Book Tour, Explore"
                  value={adUploadCtaText}
                  onChange={(e) => setAdUploadCtaText(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-xs text-zinc-400">
                  Button text displayed on video player overlay
                </p>
              </div>
            </div>

            {/* Badge and Discount Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Badge Label
                </label>
                <input
                  type="text"
                  placeholder="e.g. EXCLUSIVE, 50% OFF, LUXURY"
                  value={adUploadBadge}
                  onChange={(e) => setAdUploadBadge(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Promo / Discount Code (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. VIDEX2026"
                  value={adUploadDiscountCode}
                  onChange={(e) => setAdUploadDiscountCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                Ad Description (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Key selling points or promotional details displayed on the player overlay..."
                value={adUploadDescription}
                onChange={(e) => setAdUploadDescription(e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
              <button
                type="button"
                id="btn-preview-sponsored-ad"
                onClick={() => {
                  setPreviewTab('feed');
                  setModalPreviewTimeLeft(adUploadDuration);
                  setModalPreviewPlaying(true);
                  setAdModalMode('preview');
                }}
                className="px-4 py-2.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs group"
                title="Preview how your ad appears in the feed before submitting"
              >
                <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                <span>Preview</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setAdUploadError('');
                  }}
                  className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{adUploadId ? 'Save Changes' : 'Publish Ad Campaign'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* 3. FULL DESKTOP VIDEO CREATIVE (16:9 WIDESCREEN) CINEMA PREVIEW MODAL */}
      {showFullDesktopPreviewModal && (
        <div className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="relative w-full max-w-6xl max-h-[96vh] flex flex-col bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden text-white">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-3.5 border-b border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                  <Monitor className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                      Desktop Video Creative (16:9 Widescreen) · Full Preview
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-blue-500/20 border border-blue-400/30 text-blue-300 uppercase tracking-wider">
                      16:9 Cinema 1080p
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate">
                    {adUploadTitle || 'Featured Advertiser Campaign'} · Sponsored by <span className="text-zinc-200 font-semibold">{adUploadAdvertiser || 'Featured Brand'}</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Toggle Overlay Button */}
                <button
                  type="button"
                  onClick={() => setFullDesktopShowOverlay(!fullDesktopShowOverlay)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    fullDesktopShowOverlay
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                  title="Toggle in-stream advertiser banner and badges"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Ad Overlay:</span>
                  <span>{fullDesktopShowOverlay ? 'ON' : 'OFF (Clean Video)'}</span>
                </button>

                {/* Switch to In-Player Simulation Tab */}
                <button
                  type="button"
                  onClick={() => {
                    setShowFullDesktopPreviewModal(false);
                    setModalPreviewDevice('desktop');
                    setModalPreviewTimeLeft(adUploadDuration);
                    setModalPreviewPlaying(true);
                    setAdModalMode('preview');
                  }}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl transition-colors cursor-pointer hidden md:flex items-center gap-1.5"
                >
                  <Tv className="w-3.5 h-3.5 text-blue-400" />
                  <span>In-Player Simulation</span>
                </button>

                {/* Close Full Preview Button */}
                <button
                  type="button"
                  onClick={() => setShowFullDesktopPreviewModal(false)}
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  title="Close full 16:9 preview (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Video Player Canvas Stage */}
            <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1 flex flex-col items-center justify-center bg-black/90 space-y-4">
              <div
                ref={fullDesktopContainerRef}
                className="relative w-full aspect-video max-w-5xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-zinc-800 select-none group/player"
              >
                <video
                  ref={fullDesktopVideoRef}
                  src={activeDesktopMedia}
                  autoPlay={fullDesktopPlaying}
                  muted={fullDesktopMuted}
                  loop
                  playsInline
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    setFullDesktopCurrentTime(v.currentTime);
                    if (v.duration && !isNaN(v.duration)) {
                      setFullDesktopDuration(v.duration);
                    }
                  }}
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    if (v.duration && !isNaN(v.duration)) {
                      setFullDesktopDuration(v.duration);
                    }
                  }}
                  onClick={() => {
                    if (fullDesktopVideoRef.current) {
                      if (fullDesktopPlaying) {
                        fullDesktopVideoRef.current.pause();
                        setFullDesktopPlaying(false);
                      } else {
                        fullDesktopVideoRef.current.play();
                        setFullDesktopPlaying(true);
                      }
                    }
                  }}
                  className="w-full h-full object-contain cursor-pointer"
                />

                {/* In-Stream Advertiser Simulation Overlays (When enabled) */}
                {fullDesktopShowOverlay && (
                  <>
                    {/* Top Left Videx Ads Badge */}
                    <div className="absolute top-3.5 left-3.5 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-white font-bold text-xs flex items-center gap-2 border border-white/10 shadow-xl">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                      <span>{adUploadCategory || 'Real Estate & Luxury'}</span>
                      <span className="text-zinc-400 font-normal hidden sm:inline">
                        · Desktop 16:9 Widescreen
                      </span>
                    </div>

                    {/* Top Right Countdown Timer Badge */}
                    <div className="absolute top-3.5 right-3.5 bg-black/85 backdrop-blur-md px-3.5 py-1.5 rounded-full text-white font-black text-xs flex items-center gap-1.5 border border-amber-500/40 shadow-xl">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                      <span className="text-amber-300">Ad · {fullDesktopCountdown}s</span>
                    </div>

                    {/* Bottom Lower-Third Advertiser Banner & Skip Button */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 pointer-events-none">
                      <div className="bg-black/85 backdrop-blur-md p-3.5 sm:p-4.5 rounded-2xl border border-white/15 text-white max-w-lg shadow-2xl pointer-events-auto">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          {adUploadBadge && (
                            <span className="px-2 py-0.5 bg-blue-600 text-white font-black text-xs rounded-md tracking-wider uppercase shadow-xs">
                              {adUploadBadge}
                            </span>
                          )}
                          <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                            ★ 4.9 Rating
                          </span>
                          {adUploadDiscountCode && (
                            <span className="px-2 py-0.5 bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 font-mono text-xs rounded-md font-bold">
                              Code: {adUploadDiscountCode}
                            </span>
                          )}
                        </div>

                        <h4 className="font-extrabold text-sm sm:text-base leading-tight mb-1 text-white line-clamp-1">
                          {adUploadTitle || 'Featured Advertiser Campaign'}
                        </h4>
                        <p className="text-xs text-zinc-300 mb-2 line-clamp-1">
                          Sponsored by <span className="font-semibold text-white">{adUploadAdvertiser || 'Featured Brand'}</span>
                        </p>

                        {adUploadDescription && (
                          <p className="text-xs text-zinc-400 mb-2.5 line-clamp-2">
                            {adUploadDescription}
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <a
                            href={adUploadTargetUrl || 'https://videx.news'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95"
                          >
                            <span>{adUploadCtaText || 'Visit Site'}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>

                      {/* Interactive Skip Button */}
                      <div className="pointer-events-auto shrink-0">
                        {fullDesktopCountdown <= adUploadDuration - 5 ? (
                          <button
                            type="button"
                            id="btn-modal-skip-ads"
                            onClick={() => {
                              setFullDesktopCountdown(0);
                              if (fullDesktopVideoRef.current) {
                                fullDesktopVideoRef.current.currentTime = fullDesktopDuration || 15;
                              }
                            }}
                            className="px-3.5 py-2 bg-black/85 hover:bg-black text-white text-xs font-bold rounded-xl border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer shadow-xl active:scale-95"
                            title="Skip Ads"
                          >
                            <span>Skip Ads</span>
                            <FastForward className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <div className="px-3.5 py-2 bg-black/75 text-zinc-400 text-xs font-bold rounded-xl border border-white/10 backdrop-blur-md">
                            Skip in {fullDesktopCountdown - (adUploadDuration - 5)}s
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Interactive Player Controls Toolbar */}
              <div className="w-full max-w-5xl bg-zinc-900/90 border border-zinc-800 p-3 sm:p-4 rounded-2xl space-y-2.5 backdrop-blur-md">
                {/* Seek Scrubber Bar */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-zinc-400 shrink-0 w-10 text-right">
                    {formatSeconds(fullDesktopCurrentTime)}
                  </span>
                  <input
                    type="range"
                    min="0"
                    max={fullDesktopDuration > 0 ? fullDesktopDuration : 15}
                    step="0.1"
                    value={fullDesktopCurrentTime}
                    onChange={handleFullDesktopSeek}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg accent-blue-500 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-zinc-400 shrink-0 w-10">
                    {formatSeconds(fullDesktopDuration > 0 ? fullDesktopDuration : 15)}
                  </span>
                </div>

                {/* Button Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  {/* Left: Playback & Volume */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (fullDesktopVideoRef.current) {
                          if (fullDesktopPlaying) {
                            fullDesktopVideoRef.current.pause();
                            setFullDesktopPlaying(false);
                          } else {
                            fullDesktopVideoRef.current.play();
                            setFullDesktopPlaying(true);
                          }
                        }
                      }}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                    >
                      {fullDesktopPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{fullDesktopPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (fullDesktopVideoRef.current) {
                          fullDesktopVideoRef.current.currentTime = 0;
                          fullDesktopVideoRef.current.play();
                          setFullDesktopPlaying(true);
                          setFullDesktopCountdown(adUploadDuration);
                        }
                      }}
                      className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-zinc-300 font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Restart from beginning"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restart</span>
                    </button>

                    <div className="flex items-center gap-1.5 bg-zinc-800/80 px-2 py-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => {
                          const nextMuted = !fullDesktopMuted;
                          setFullDesktopMuted(nextMuted);
                          if (fullDesktopVideoRef.current) {
                            fullDesktopVideoRef.current.muted = nextMuted;
                          }
                        }}
                        className="p-1 hover:text-blue-400 transition-colors cursor-pointer text-zinc-300"
                        title={fullDesktopMuted ? 'Unmute Audio' : 'Mute Audio'}
                      >
                        {fullDesktopMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={fullDesktopMuted ? 0 : fullDesktopVolume}
                        onChange={handleFullDesktopVolumeChange}
                        className="w-16 sm:w-20 h-1 bg-zinc-700 rounded-lg accent-blue-500 cursor-pointer"
                        title="Volume"
                      />
                    </div>
                  </div>

                  {/* Middle: Speed Controls */}
                  <div className="flex items-center gap-1 bg-zinc-800/80 p-1 rounded-xl">
                    <span className="text-[11px] text-zinc-400 font-semibold px-1 hidden sm:inline">Speed:</span>
                    {[0.5, 1, 1.25, 1.5, 2].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => handleFullDesktopSpeedChange(spd)}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          fullDesktopPlaybackSpeed === spd
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  {/* Right: Technical Specs & Native Fullscreen */}
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-zinc-800 rounded-xl text-zinc-300 font-mono text-[11px] font-bold hidden sm:inline">
                      16:9 Cinema · 1080p
                    </span>
                    <button
                      type="button"
                      onClick={toggleFullDesktopNativeFullscreen}
                      className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Toggle Fullscreen"
                    >
                      {fullDesktopIsNativeFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">Fullscreen</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Sample 16:9 Preset Switcher Bar for Quick Testing */}
              <div className="w-full max-w-5xl bg-zinc-900/60 border border-zinc-800/80 p-3 rounded-2xl">
                <div className="flex items-center justify-between mb-2 flex-wrap gap-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs font-bold text-zinc-300">
                      Sample 16:9 Widescreen Creatives (Switch 1-Click to Test):
                    </span>
                  </div>
                  {desktopFilePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        if (fullDesktopVideoRef.current) {
                          fullDesktopVideoRef.current.src = desktopFilePreview;
                          fullDesktopVideoRef.current.play();
                        }
                      }}
                      className="text-xs text-emerald-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Switch Back to Uploaded Video</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_DESKTOP_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        handleInsertDesktopPreset(preset);
                        if (fullDesktopVideoRef.current) {
                          fullDesktopVideoRef.current.src = preset.url;
                          fullDesktopVideoRef.current.play();
                          setFullDesktopPlaying(true);
                        }
                      }}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        activeDesktopMedia === preset.url
                          ? 'bg-blue-950/60 border-blue-500 ring-1 ring-blue-500/50 text-white'
                          : 'bg-zinc-800/60 border-zinc-700/60 hover:bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{preset.name}</div>
                      <div className="text-[10px] text-zinc-400 truncate">{preset.category}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
