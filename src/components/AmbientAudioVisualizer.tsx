import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ambientAudio } from '../lib/ambientAudioManager';
import { Sparkles, Activity, Radio, Waves, Volume2, VolumeX, Disc3, Zap, TrendingUp } from 'lucide-react';

interface AmbientAudioVisualizerProps {
  ambientVolume: number;
  isAmbientMuted: boolean;
  isDarkMode: boolean;
  onPlayTestSound?: () => void;
}

const BAR_COUNT = 14;

export const AmbientAudioVisualizer: React.FC<AmbientAudioVisualizerProps> = ({
  ambientVolume,
  isAmbientMuted,
  isDarkMode,
  onPlayTestSound,
}) => {
  const [levels, setLevels] = useState<number[]>(() => new Array(BAR_COUNT).fill(0.06));
  const [peakLevels, setPeakLevels] = useState<number[]>(() => new Array(BAR_COUNT).fill(0.06));
  const [isActivelyPlaying, setIsActivelyPlaying] = useState<boolean>(false);
  const [isBgActive, setIsBgActive] = useState<boolean>(() => ambientAudio.isBackgroundSoundActive());
  const [vizMode, setVizMode] = useState<'wave' | 'bars' | 'dual'>('wave');
  const [currentDisplayVolume, setCurrentDisplayVolume] = useState<number>(0);
  const [currentRms, setCurrentRms] = useState<number>(0);

  // Real-time Peak-Level Frequency Visualizer State
  const [peakMeterData, setPeakMeterData] = useState<{
    peak: number;
    peakHold: number;
    peakDb: number;
    isClipping: boolean;
    lowPeak: number;
    lowPeakHold: number;
    midPeak: number;
    midPeakHold: number;
    highPeak: number;
    highPeakHold: number;
  }>({
    peak: 0,
    peakHold: 0,
    peakDb: -48,
    isClipping: false,
    lowPeak: 0,
    lowPeakHold: 0,
    midPeak: 0,
    midPeakHold: 0,
    highPeak: 0,
    highPeakHold: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const smoothedLevelsRef = useRef<number[]>(new Array(BAR_COUNT).fill(0.06));
  const peakHoldRef = useRef<number[]>(new Array(BAR_COUNT).fill(0.06));
  const peakHoldTimeRef = useRef<number[]>(new Array(BAR_COUNT).fill(0));
  const phaseRef = useRef<number>(0);
  const smoothedVolumeRef = useRef<number>(0);
  const smoothedRmsRef = useRef<number>(0);

  // Peak Ballistics & Frequency Band Refs
  const masterPeakRef = useRef<number>(0);
  const masterPeakHoldRef = useRef<number>(0);
  const masterPeakHoldTimeRef = useRef<number>(0);

  const lowPeakRef = useRef<number>(0);
  const lowPeakHoldRef = useRef<number>(0);
  const lowPeakHoldTimeRef = useRef<number>(0);

  const midPeakRef = useRef<number>(0);
  const midPeakHoldRef = useRef<number>(0);
  const midPeakHoldTimeRef = useRef<number>(0);

  const highPeakRef = useRef<number>(0);
  const highPeakHoldRef = useRef<number>(0);
  const highPeakHoldTimeRef = useRef<number>(0);

  // Sync background sound volume whenever ambientVolume or mute state changes
  useEffect(() => {
    if (isBgActive) {
      ambientAudio.updateBackgroundVolume(ambientVolume, isAmbientMuted);
    }
  }, [ambientVolume, isAmbientMuted, isBgActive]);

  const toggleBackgroundSound = useCallback(() => {
    if (isBgActive) {
      ambientAudio.stopBackgroundSound();
      setIsBgActive(false);
    } else {
      ambientAudio.startBackgroundSound(ambientVolume, isAmbientMuted);
      setIsBgActive(true);
    }
  }, [isBgActive, ambientVolume, isAmbientMuted]);

  // Real-time animation loop for canvas waveform, peak effects, and responsive spectrum
  useEffect(() => {
    let lastTime = performance.now();

    const updateFrame = (currentTime: number) => {
      const delta = Math.min(50, currentTime - lastTime) / 1000;
      lastTime = currentTime;
      phaseRef.current += delta * 4.2;

      const targetVolume = isAmbientMuted ? 0 : Math.max(0, Math.min(1, ambientVolume));
      // Smooth volume interpolation for responsive, organic elasticity
      smoothedVolumeRef.current += (targetVolume - smoothedVolumeRef.current) * 0.22;
      const effectiveVolume = smoothedVolumeRef.current;

      // Extract real-time time-domain waveform data and frequency spectrum
      const { timeDomain, rms, peak, isLiveAudio } = ambientAudio.getTimeDomainData();
      const { data: freqData, peakEnergy } = ambientAudio.getLiveFrequencyData();

      smoothedRmsRef.current += (rms - smoothedRmsRef.current) * 0.18;
      const effectiveRms = smoothedRmsRef.current;

      const hasActiveSound = (isLiveAudio || peak > 0.02 || isBgActive || peakEnergy > 0.02) && targetVolume > 0;
      setIsActivelyPlaying(hasActiveSound);

      // --- Compute Real-Time Frequency Band Peaks & Master Peak Level ---
      let rawLowPeak = 0;
      let rawMidPeak = 0;
      let rawHighPeak = 0;
      let rawMasterPeak = 0;

      if (hasActiveSound && freqData && freqData.length > 0) {
        const totalBins = freqData.length;
        const lowBinEnd = Math.max(1, Math.min(10, Math.floor(totalBins * 0.1)));
        const midBinEnd = Math.min(totalBins, Math.floor(totalBins * 0.45));
        const highBinEnd = Math.min(totalBins, Math.floor(totalBins * 0.9));

        let maxL = 0;
        for (let b = 0; b < lowBinEnd; b++) {
          if (freqData[b] > maxL) maxL = freqData[b];
        }
        rawLowPeak = Math.min(1.0, (maxL / 255) * effectiveVolume * 1.6);

        let maxM = 0;
        for (let b = lowBinEnd; b < midBinEnd; b++) {
          if (freqData[b] > maxM) maxM = freqData[b];
        }
        rawMidPeak = Math.min(1.0, (maxM / 255) * effectiveVolume * 1.7);

        let maxH = 0;
        for (let b = midBinEnd; b < highBinEnd; b++) {
          if (freqData[b] > maxH) maxH = freqData[b];
        }
        rawHighPeak = Math.min(1.0, (maxH / 255) * effectiveVolume * 1.9);

        rawMasterPeak = Math.max(
          rawLowPeak,
          rawMidPeak,
          rawHighPeak,
          Math.min(1.0, (peakEnergy || 0) * effectiveVolume * 1.5),
          Math.min(1.0, peak * effectiveVolume * 1.4)
        );
      } else if (hasActiveSound && isBgActive) {
        const synthPhase = phaseRef.current;
        rawLowPeak = Math.min(1.0, (Math.sin(synthPhase * 1.8) * 0.3 + 0.5) * effectiveVolume * 0.85);
        rawMidPeak = Math.min(1.0, (Math.cos(synthPhase * 2.4) * 0.3 + 0.45) * effectiveVolume * 0.8);
        rawHighPeak = Math.min(1.0, (Math.sin(synthPhase * 3.1) * 0.25 + 0.35) * effectiveVolume * 0.65);
        rawMasterPeak = Math.max(rawLowPeak, rawMidPeak, rawHighPeak);
      } else {
        rawLowPeak = 0;
        rawMidPeak = 0;
        rawHighPeak = 0;
        rawMasterPeak = 0;
      }

      // Snappy Studio Attack & Gravity Release Ballistics
      const attackSpeed = 0.84;
      const releaseDecay = delta * 1.85;

      const calcBallistics = (
        rawVal: number,
        currRef: React.MutableRefObject<number>,
        holdRef: React.MutableRefObject<number>,
        timeRef: React.MutableRefObject<number>
      ) => {
        let val = currRef.current;
        if (rawVal >= val) {
          val = val + (rawVal - val) * attackSpeed;
        } else {
          val = Math.max(0, val - releaseDecay);
        }
        currRef.current = val;

        let hold = holdRef.current;
        if (val >= hold) {
          hold = val;
          holdRef.current = hold;
          timeRef.current = currentTime;
        } else {
          if (currentTime - timeRef.current > 750) {
            hold = Math.max(val, hold - delta * 1.25);
            holdRef.current = hold;
          }
        }
        return { val, hold };
      };

      const masterB = calcBallistics(rawMasterPeak, masterPeakRef, masterPeakHoldRef, masterPeakHoldTimeRef);
      const lowB = calcBallistics(rawLowPeak, lowPeakRef, lowPeakHoldRef, lowPeakHoldTimeRef);
      const midB = calcBallistics(rawMidPeak, midPeakRef, midPeakHoldRef, midPeakHoldTimeRef);
      const highB = calcBallistics(rawHighPeak, highPeakRef, highPeakHoldRef, highPeakHoldTimeRef);

      const clampedPeak = Math.max(0.0039, masterB.val);
      const calculatedDb = Math.round(Math.max(-48, Math.min(0, 20 * Math.log10(clampedPeak))));
      const isClipping = masterB.val >= 0.88;

      setPeakMeterData({
        peak: masterB.val,
        peakHold: masterB.hold,
        peakDb: calculatedDb,
        isClipping,
        lowPeak: lowB.val,
        lowPeakHold: lowB.hold,
        midPeak: midB.val,
        midPeakHold: midB.hold,
        highPeak: highB.val,
        highPeakHold: highB.hold,
      });

      // Render Real-Time Oscilloscope Waveform & Peak Visualizer on Canvas
      const canvas = canvasRef.current;
      if (canvas && (vizMode === 'wave' || vizMode === 'dual')) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const displayWidth = canvas.clientWidth || 180;
          const displayHeight = canvas.clientHeight || 42;

          if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
            canvas.width = displayWidth * dpr;
            canvas.height = displayHeight * dpr;
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, displayWidth, displayHeight);

          const centerY = displayHeight / 2;
          const sampleCount = Math.min(timeDomain.length, 96);
          const t = phaseRef.current;

          // 1. Draw subtle center baseline (zero-crossing guide)
          ctx.beginPath();
          ctx.lineWidth = 1;
          ctx.strokeStyle = isDarkMode ? 'rgba(82, 82, 91, 0.4)' : 'rgba(161, 161, 170, 0.4)';
          ctx.setLineDash([3, 4]);
          ctx.moveTo(0, centerY);
          ctx.lineTo(displayWidth, centerY);
          ctx.stroke();
          ctx.setLineDash([]);

          // 2. If muted or volume is zero, render a gentle resting breath baseline
          if (effectiveVolume <= 0.002) {
            ctx.beginPath();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = isDarkMode ? '#52525b' : '#a1a1aa';
            const flatlinePoints = 20;
            for (let i = 0; i <= flatlinePoints; i++) {
              const x = (i / flatlinePoints) * displayWidth;
              const restingAmp = Math.sin(t * 1.5 + (i / flatlinePoints) * Math.PI * 2) * 0.8;
              const y = centerY + restingAmp;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          } else {
            // 3. Dual Mode: Render subtle backdrop frequency bars
            if (vizMode === 'dual') {
              const barCount = 12;
              const barW = displayWidth / barCount;
              for (let b = 0; b < barCount; b++) {
                const bin = Math.floor((b / barCount) * (freqData.length - 1));
                const normVal = (freqData[bin] || 0) / 255;
                const bHeight = Math.max(2, normVal * (displayHeight * 0.42) * effectiveVolume);
                ctx.fillStyle = isDarkMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(37, 99, 235, 0.12)';
                ctx.fillRect(b * barW + 1, centerY - bHeight / 2, barW - 2, bHeight);
              }
            }

            // Calculate waveform points array
            const points: { x: number; y: number }[] = [];
            const ghostPoints: { x: number; y: number }[] = [];

            for (let i = 0; i < sampleCount; i++) {
              const normX = i / (sampleCount - 1);
              const x = normX * displayWidth;

              // Read live audio pressure from timeDomain (128 is midpoint)
              const rawByte = timeDomain[i] !== undefined ? timeDomain[i] : 128;
              const rawNorm = (rawByte - 128) / 128; // Range: -1.0 to +1.0

              // Organic acoustic harmonic wave component
              const harmonic1 = Math.sin(t * 3.2 + normX * Math.PI * 4);
              const harmonic2 = Math.cos(t * 2.1 - normX * Math.PI * 2.5);
              const harmonic3 = Math.sin(t * 1.4 + normX * Math.PI * 6);
              const ambientSwell = (harmonic1 * 0.5 + harmonic2 * 0.35 + harmonic3 * 0.15);

              // Acoustic windowing / edge taper to prevent boundary clipping
              const taper = Math.sin(normX * Math.PI);

              // Real-time amplitude calculation directly scaled by playback volume
              const maxHalfHeight = displayHeight * 0.44;
              const combinedWave = (rawNorm * 1.6 + ambientSwell * 0.6) * taper;
              const calculatedAmp = combinedWave * maxHalfHeight * effectiveVolume;

              // Constrain safely within canvas
              const clampedAmp = Math.max(-maxHalfHeight, Math.min(maxHalfHeight, calculatedAmp));
              const y = centerY + clampedAmp;
              points.push({ x, y });

              // Ghost wave with phase shift for cinematic visual depth
              const ghostWave = (rawNorm * 1.2 + Math.sin(t * 2.8 - normX * Math.PI * 3) * 0.5) * taper;
              const ghostAmp = ghostWave * (maxHalfHeight * 0.7) * effectiveVolume;
              ghostPoints.push({ x, y: centerY + ghostAmp });
            }

            // A. Gradient Fill underneath Waveform Area
            ctx.beginPath();
            ctx.moveTo(0, centerY);
            for (let i = 0; i < points.length; i++) {
              ctx.lineTo(points[i].x, points[i].y);
            }
            ctx.lineTo(displayWidth, centerY);
            ctx.closePath();

            const fillGrad = ctx.createLinearGradient(0, 0, 0, displayHeight);
            if (isDarkMode) {
              fillGrad.addColorStop(0, hasActiveSound ? 'rgba(16, 185, 129, 0.22)' : 'rgba(59, 130, 246, 0.2)');
              fillGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.08)');
              fillGrad.addColorStop(1, 'rgba(99, 102, 241, 0.02)');
            } else {
              fillGrad.addColorStop(0, hasActiveSound ? 'rgba(5, 150, 105, 0.25)' : 'rgba(37, 99, 235, 0.2)');
              fillGrad.addColorStop(0.5, 'rgba(37, 99, 235, 0.08)');
              fillGrad.addColorStop(1, 'rgba(79, 70, 229, 0.02)');
            }
            ctx.fillStyle = fillGrad;
            ctx.fill();

            // B. Secondary Faint Harmonic Ghost Trace
            ctx.beginPath();
            ctx.lineWidth = 1;
            ctx.strokeStyle = isDarkMode ? 'rgba(96, 165, 250, 0.35)' : 'rgba(59, 130, 246, 0.3)';
            for (let i = 0; i < ghostPoints.length; i++) {
              if (i === 0) ctx.moveTo(ghostPoints[i].x, ghostPoints[i].y);
              else ctx.lineTo(ghostPoints[i].x, ghostPoints[i].y);
            }
            ctx.stroke();

            // C. Dynamic Peak-Level Visualizer Envelope Guide Rails (Synced to frequency peak)
            if (hasActiveSound && effectiveVolume > 0.02 && masterPeakRef.current > 0.04) {
              const peakNorm = masterPeakRef.current;
              const maxHalfHeight = displayHeight * 0.44;
              const peakYDistance = Math.min(maxHalfHeight * 0.98, Math.max(3, peakNorm * maxHalfHeight * 1.05));
              const topPeakY = centerY - peakYDistance;
              const bottomPeakY = centerY + peakYDistance;
              const isHighPeak = peakNorm > 0.82;

              ctx.save();
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = isHighPeak
                ? 'rgba(239, 68, 68, 0.75)'
                : isDarkMode
                ? 'rgba(52, 211, 153, 0.6)'
                : 'rgba(5, 150, 105, 0.6)';

              // Top peak rail
              ctx.beginPath();
              ctx.moveTo(6, topPeakY);
              ctx.lineTo(displayWidth - 6, topPeakY);
              ctx.stroke();

              // Bottom peak rail
              ctx.beginPath();
              ctx.moveTo(6, bottomPeakY);
              ctx.lineTo(displayWidth - 6, bottomPeakY);
              ctx.stroke();

              ctx.setLineDash([]);

              // Peak boundary end tick caps
              ctx.fillStyle = isHighPeak ? '#ef4444' : isDarkMode ? '#34d399' : '#059669';
              ctx.fillRect(4, topPeakY - 1.5, 3, 3);
              ctx.fillRect(displayWidth - 7, topPeakY - 1.5, 3, 3);
              ctx.fillRect(4, bottomPeakY - 1.5, 3, 3);
              ctx.fillRect(displayWidth - 7, bottomPeakY - 1.5, 3, 3);

              // Transient flash overlay on high peak surges
              if (isHighPeak) {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.10)';
                ctx.fillRect(0, 0, displayWidth, displayHeight);
              }
              ctx.restore();
            }

            // D. Primary Glowing Waveform Stroke
            ctx.beginPath();
            ctx.lineWidth = Math.min(2.5, 1.2 + effectiveVolume * 1.1);

            const strokeGrad = ctx.createLinearGradient(0, 0, displayWidth, 0);
            if (hasActiveSound) {
              strokeGrad.addColorStop(0, '#3b82f6');
              strokeGrad.addColorStop(0.35, '#10b981');
              strokeGrad.addColorStop(0.7, '#06b6d4');
              strokeGrad.addColorStop(1, '#6366f1');
            } else {
              strokeGrad.addColorStop(0, '#3b82f6');
              strokeGrad.addColorStop(0.5, '#60a5fa');
              strokeGrad.addColorStop(1, '#818cf8');
            }
            ctx.strokeStyle = strokeGrad;

            // Smooth Cardinal / Catmull-Rom curve through points
            for (let i = 0; i < points.length; i++) {
              if (i === 0) {
                ctx.moveTo(points[i].x, points[i].y);
              } else {
                const prev = points[i - 1];
                const curr = points[i];
                const midX = (prev.x + curr.x) / 2;
                const midY = (prev.y + curr.y) / 2;
                ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
              }
            }
            if (points.length > 0) {
              const last = points[points.length - 1];
              ctx.lineTo(last.x, last.y);
            }
            ctx.stroke();

            // E. Real-Time Peak Crest Accent Dots
            if (effectiveVolume > 0.3) {
              let maxPoint = points[0];
              let minPoint = points[0];
              for (let i = 0; i < points.length; i++) {
                if (points[i].y < minPoint.y) minPoint = points[i];
                if (points[i].y > maxPoint.y) maxPoint = points[i];
              }

              ctx.fillStyle = hasActiveSound ? '#34d399' : '#60a5fa';
              ctx.beginPath();
              ctx.arc(minPoint.x, minPoint.y, 2.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.beginPath();
              ctx.arc(maxPoint.x, maxPoint.y, 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          ctx.restore();
        }
      }

      // Compute Spectrum Bars (used in 'bars' mode)
      const nextLevels: number[] = [];
      const nowMs = performance.now();

      for (let i = 0; i < BAR_COUNT; i++) {
        let targetLevel = 0.05;

        if (isAmbientMuted || targetVolume === 0) {
          targetLevel = 0.04;
        } else if (hasActiveSound && freqData.length > 0) {
          const binIndex = Math.min(freqData.length - 1, Math.floor((i / BAR_COUNT) * (freqData.length * 0.85)));
          const rawByte = freqData[binIndex] || 0;
          const normalized = rawByte / 255;
          const eqWeight = 1.0 + Math.sin((i / (BAR_COUNT - 1)) * Math.PI) * 0.55;
          targetLevel = Math.min(1.0, Math.max(0.08, normalized * eqWeight * effectiveVolume * 1.9));
        } else {
          const t = currentTime * 0.0035;
          const wave1 = Math.sin(t * 2.4 + i * 0.5);
          const wave2 = Math.cos(t * 1.6 - i * 0.38);
          const combined = (wave1 * 0.5 + wave2 * 0.35 + 1) * 0.5;
          const bellCurve = 1 - Math.pow(Math.abs((i - (BAR_COUNT - 1) / 2) / ((BAR_COUNT - 1) / 2)), 1.8) * 0.35;
          targetLevel = Math.max(0.06, combined * bellCurve * effectiveVolume * 0.88);
        }

        const currentSmooth = smoothedLevelsRef.current[i] || 0.06;
        const lerpFactor = targetLevel > currentSmooth ? 0.38 : 0.16;
        const smoothed = currentSmooth + (targetLevel - currentSmooth) * lerpFactor;
        smoothedLevelsRef.current[i] = smoothed;
        nextLevels.push(smoothed);

        const currentPeak = peakHoldRef.current[i] || 0.06;
        if (smoothed >= currentPeak) {
          peakHoldRef.current[i] = smoothed;
          peakHoldTimeRef.current[i] = nowMs;
        } else {
          const timeSincePeak = nowMs - (peakHoldTimeRef.current[i] || 0);
          if (timeSincePeak > 150) {
            const dropRate = delta * 1.3;
            peakHoldRef.current[i] = Math.max(smoothed, currentPeak - dropRate);
          }
        }
      }

      setLevels(nextLevels);
      setPeakLevels([...peakHoldRef.current]);
      setCurrentDisplayVolume(effectiveVolume);
      setCurrentRms(effectiveRms);

      animationFrameRef.current = requestAnimationFrame(updateFrame);
    };

    animationFrameRef.current = requestAnimationFrame(updateFrame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [ambientVolume, isAmbientMuted, isDarkMode, vizMode, isBgActive]);

  return (
    <div className="w-full flex flex-col items-center select-none" id="ambient-audio-visualizer-container">
      {/* Top Header & Live Waveform Mode Controls */}
      <div className="w-full flex items-center justify-between px-1 mb-1.5 text-xs">
        {/* Status Indicator */}
        <div className="flex items-center gap-1 font-mono font-bold tracking-tight">
          <Activity
            className={`w-3.5 h-3.5 transition-colors ${
              isAmbientMuted || ambientVolume === 0
                ? 'text-zinc-500'
                : isActivelyPlaying
                ? 'text-emerald-500 dark:text-emerald-400 animate-pulse'
                : 'text-blue-500 dark:text-blue-400'
            }`}
          />
          <span
            className={`${
              isAmbientMuted || ambientVolume === 0
                ? 'text-zinc-500 dark:text-zinc-400'
                : isActivelyPlaying
                ? 'text-emerald-500 dark:text-emerald-400'
                : 'text-zinc-400 dark:text-zinc-600'
            }`}
          >
            {isAmbientMuted || ambientVolume === 0
              ? 'MUTED'
              : isBgActive
              ? 'BG SOUND ON'
              : isActivelyPlaying
              ? 'LIVE WAVE'
              : 'WAVEFORM'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Continuous Background Sound Toggle Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBackgroundSound();
            }}
            className={`flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer ${
              isBgActive
                ? 'bg-emerald-500/20 text-emerald-400 dark:text-emerald-600 border border-emerald-500/30'
                : 'bg-zinc-800/60 dark:bg-zinc-200/80 text-zinc-400 dark:text-zinc-600 hover:text-zinc-200 dark:hover:text-zinc-900 border border-zinc-700/60 dark:border-zinc-300/60'
            }`}
            title={isBgActive ? 'Stop background ambient soundscape' : 'Play continuous soothing background ambient soundscape'}
            id="btn-toggle-bg-ambient-sound"
          >
            <Disc3 className={`w-3 h-3 ${isBgActive ? 'animate-spin text-emerald-400' : ''}`} />
            <span>{isBgActive ? 'Tone On' : 'Tone'}</span>
          </button>

          {/* Mode Switcher: Waveform vs Bars vs Dual */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setVizMode((m) => (m === 'wave' ? 'dual' : m === 'dual' ? 'bars' : 'wave'));
            }}
            className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 hover:text-zinc-200 dark:hover:text-zinc-800 p-0.5 rounded transition-colors cursor-pointer flex items-center gap-0.5"
            title={`Mode: ${vizMode.toUpperCase()} (Click to toggle Wave / Dual / Bars)`}
            id="btn-toggle-viz-mode"
          >
            {vizMode === 'wave' ? (
              <Waves className="w-3.5 h-3.5 text-blue-400 dark:text-blue-600" />
            ) : vizMode === 'dual' ? (
              <Zap className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
            ) : (
              <Radio className="w-3.5 h-3.5 text-indigo-400 dark:text-indigo-600" />
            )}
          </button>

          {/* Quick Audition / Test Trigger Button */}
          {onPlayTestSound && !isAmbientMuted && ambientVolume > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlayTestSound();
              }}
              className="flex items-center gap-1 text-xs font-semibold text-blue-400 dark:text-blue-600 hover:text-blue-300 dark:hover:text-blue-700 bg-blue-500/10 hover:bg-blue-500/20 px-1.5 py-0.5 rounded transition-all cursor-pointer"
              title="Play test audio pulse to visualize real-time waveform & peak reaction"
              id="btn-audition-pulse"
            >
              <Sparkles className="w-3 h-3" />
              <span>Test</span>
            </button>
          )}
        </div>
      </div>

      {/* Waveform / Spectrum Display Container */}
      <div
        onClick={() => {
          if (onPlayTestSound && !isAmbientMuted && ambientVolume > 0) {
            onPlayTestSound();
          }
        }}
        className="w-full h-11 px-2 py-1 bg-zinc-950/70 dark:bg-zinc-200/70 rounded-xl border border-zinc-800/80 dark:border-zinc-300/80 flex items-center justify-center cursor-pointer relative overflow-hidden group/viz transition-colors hover:border-blue-500/50 shadow-inner"
        title={!isAmbientMuted && ambientVolume > 0 ? 'Click to trigger audio pulse to watch real-time waveform & peak spike' : undefined}
        id="visualizer-display-box"
      >
        {/* Subtle background glow when actively playing */}
        {isActivelyPlaying && (
          <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-400/10 animate-pulse pointer-events-none" />
        )}

        {/* Real-time Oscilloscope Waveform & Peak Envelope Canvas */}
        <canvas
          ref={canvasRef}
          width={180}
          height={44}
          className={`w-full h-full pointer-events-none transition-opacity duration-150 ${
            vizMode === 'bars' ? 'hidden' : 'block'
          }`}
          id="ambient-waveform-canvas"
        />

        {/* Spectrum Bars Mode (active when vizMode === 'bars') */}
        {vizMode === 'bars' && (
          <div className="w-full h-full flex items-end justify-between gap-1">
            {levels.map((level, i) => {
              const heightPx = Math.max(3, Math.min(34, Math.round(level * 34)));
              const peakHeightPx = Math.max(4, Math.min(34, Math.round((peakLevels[i] || level) * 34)));
              const isMutedState = isAmbientMuted || ambientVolume === 0;

              return (
                <div key={i} className="flex-1 h-full flex flex-col justify-end items-center relative">
                  {!isMutedState && (
                    <div
                      className="w-full max-w-[5px] h-[2px] rounded-full transition-all duration-75 absolute pointer-events-none"
                      style={{
                        bottom: `${peakHeightPx}px`,
                        backgroundColor: isActivelyPlaying
                          ? isDarkMode
                            ? '#34d399'
                            : '#059669'
                          : isDarkMode
                          ? '#60a5fa'
                          : '#2563eb',
                        opacity: isActivelyPlaying ? 0.95 : 0.7,
                      }}
                    />
                  )}
                  <div
                    className="w-full max-w-[5px] rounded-t-sm transition-all duration-75"
                    style={{
                      height: `${heightPx}px`,
                      background: isMutedState
                        ? isDarkMode
                          ? '#52525b'
                          : '#a1a1aa'
                        : isActivelyPlaying
                        ? 'linear-gradient(to top, #2563eb, #3b82f6, #10b981)'
                        : 'linear-gradient(to top, #2563eb, #60a5fa)',
                      opacity: isMutedState ? 0.25 : 0.85 + (i % 3) * 0.08,
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dynamic Waveform Reactivity Bar: Shows Real-time Volume Amplitude scaling */}
      <div className="w-full flex items-center justify-between px-1.5 mt-1.5 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
        <span className="flex items-center gap-1">
          {isAmbientMuted || ambientVolume === 0 ? (
            <VolumeX className="w-3 h-3 text-red-400" />
          ) : (
            <Volume2 className="w-3 h-3 text-blue-400" />
          )}
          <span>WAVE AMP: {isAmbientMuted ? '0%' : `${Math.round(currentDisplayVolume * 100)}%`}</span>
        </span>
        <span className="font-semibold text-zinc-400 dark:text-zinc-500">
          {isAmbientMuted || ambientVolume === 0
            ? 'FLATLINE'
            : isBgActive
            ? 'TONE: 110Hz'
            : `ENERGY: ${(currentRms * 100).toFixed(0)}%`}
        </span>
      </div>

      {/* --- Real-Time Peak-Level Frequency Visualizer Effect --- */}
      <div
        className="w-full mt-2 p-2 rounded-xl bg-zinc-900/90 dark:bg-zinc-100/95 border border-zinc-800/90 dark:border-zinc-300 shadow-xs flex flex-col gap-1.5"
        id="ambient-peak-level-visualizer"
      >
        {/* Peak Level Header & Dynamic Readout */}
        <div className="flex items-center justify-between text-[10px] font-mono">
          <div className="flex items-center gap-1.5">
            <div
              className={`w-2 h-2 rounded-full transition-colors ${
                peakMeterData.isClipping
                  ? 'bg-rose-500 animate-ping'
                  : isActivelyPlaying && peakMeterData.peak > 0.05
                  ? 'bg-emerald-400'
                  : 'bg-zinc-600 dark:bg-zinc-400'
              }`}
            />
            <span className="font-bold tracking-wider text-zinc-200 dark:text-zinc-800 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400 dark:text-emerald-600" />
              PEAK LEVEL
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Dynamic dB Headroom Readout */}
            <span
              className={`px-1.5 py-0.5 rounded font-bold transition-colors ${
                peakMeterData.isClipping
                  ? 'bg-rose-500/20 text-rose-400 dark:text-rose-600 border border-rose-500/40'
                  : isActivelyPlaying && peakMeterData.peak > 0.05
                  ? 'bg-emerald-500/15 text-emerald-400 dark:text-emerald-600 border border-emerald-500/30'
                  : 'bg-zinc-800 dark:bg-zinc-200 text-zinc-500 dark:text-zinc-500'
              }`}
            >
              {isAmbientMuted || ambientVolume === 0
                ? '-∞ dB'
                : peakMeterData.peakDb > -48
                ? `${peakMeterData.peakDb} dB`
                : '-∞ dB'}
            </span>

            {/* Peak percentage / CLIP Status Badge */}
            <span
              className={`text-[10px] font-bold px-1 py-0.5 rounded ${
                peakMeterData.isClipping
                  ? 'bg-rose-500 text-white font-extrabold'
                  : isActivelyPlaying && peakMeterData.peak > 0.05
                  ? 'text-emerald-400 dark:text-emerald-600'
                  : 'text-zinc-400 dark:text-zinc-500'
              }`}
            >
              {peakMeterData.isClipping ? 'CLIP' : `${Math.round(peakMeterData.peak * 100)}%`}
            </span>
          </div>
        </div>

        {/* Master Frequency Peak-Level Meter Bar with Floating Peak-Hold Needle */}
        <div className="relative w-full h-3 bg-zinc-950 dark:bg-zinc-200 rounded-md overflow-hidden border border-zinc-800 dark:border-zinc-300 shadow-inner">
          {/* Dynamic Frequency Peak Bar Fill */}
          <div
            className="h-full rounded-xs transition-all duration-75"
            style={{
              width: `${isAmbientMuted ? 0 : Math.min(100, Math.round(peakMeterData.peak * 100))}%`,
              background: 'linear-gradient(to right, #10b981 0%, #3b82f6 50%, #f59e0b 80%, #ef4444 100%)',
              boxShadow: peakMeterData.peak > 0.4 ? '0 0 8px rgba(59, 130, 246, 0.45)' : 'none',
            }}
          />

          {/* Floating Studio Peak-Hold Marker */}
          {!isAmbientMuted && ambientVolume > 0 && peakMeterData.peakHold > 0.02 && (
            <div
              className="absolute top-0 bottom-0 w-[2px] transition-all duration-75 pointer-events-none"
              style={{
                left: `calc(${Math.min(99, Math.round(peakMeterData.peakHold * 100))}% - 1px)`,
                backgroundColor: peakMeterData.peakHold > 0.85 ? '#ef4444' : '#ffffff',
                boxShadow: peakMeterData.peakHold > 0.85 ? '0 0 6px #ef4444' : '0 0 4px #ffffff',
              }}
            />
          )}
        </div>

        {/* Calibrated dB Scale Labels */}
        <div className="flex justify-between items-center px-0.5 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
          <span>-48dB</span>
          <span>-24dB</span>
          <span>-12dB</span>
          <span>-6dB</span>
          <span className={peakMeterData.isClipping ? 'text-rose-400 dark:text-rose-600 font-bold' : ''}>0dB</span>
        </div>

        {/* Tri-Band Real-Time Frequency Peak Level Visualizer (LOW / MID / HIGH) */}
        <div className="grid grid-cols-3 gap-2 mt-0.5 pt-1.5 border-t border-zinc-800/60 dark:border-zinc-200">
          {/* Low Frequency / Bass Peak */}
          <div className="flex flex-col gap-0.5">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-blue-400 dark:text-blue-600 font-bold">LOW</span>
              <span className="text-zinc-500 dark:text-zinc-400">{Math.round(peakMeterData.lowPeak * 100)}%</span>
            </div>
            <div className="relative w-full h-1.5 bg-zinc-950 dark:bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${isAmbientMuted ? 0 : Math.round(peakMeterData.lowPeak * 100)}%`,
                  background: 'linear-gradient(to right, #2563eb, #38bdf8)',
                }}
              />
              {peakMeterData.lowPeakHold > 0.05 && (
                <div
                  className="absolute top-0 bottom-0 w-[2px] bg-white rounded-full transition-all"
                  style={{ left: `calc(${Math.min(98, Math.round(peakMeterData.lowPeakHold * 100))}% - 1px)` }}
                />
              )}
            </div>
          </div>

          {/* Mid Frequency / Vocal Peak */}
          <div className="flex flex-col gap-0.5">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-emerald-400 dark:text-emerald-600 font-bold">MID</span>
              <span className="text-zinc-500 dark:text-zinc-400">{Math.round(peakMeterData.midPeak * 100)}%</span>
            </div>
            <div className="relative w-full h-1.5 bg-zinc-950 dark:bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${isAmbientMuted ? 0 : Math.round(peakMeterData.midPeak * 100)}%`,
                  background: 'linear-gradient(to right, #059669, #34d399)',
                }}
              />
              {peakMeterData.midPeakHold > 0.05 && (
                <div
                  className="absolute top-0 bottom-0 w-[2px] bg-white rounded-full transition-all"
                  style={{ left: `calc(${Math.min(98, Math.round(peakMeterData.midPeakHold * 100))}% - 1px)` }}
                />
              )}
            </div>
          </div>

          {/* High Frequency / Treble Peak */}
          <div className="flex flex-col gap-0.5">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-indigo-400 dark:text-indigo-600 font-bold">HIGH</span>
              <span className="text-zinc-500 dark:text-zinc-400">{Math.round(peakMeterData.highPeak * 100)}%</span>
            </div>
            <div className="relative w-full h-1.5 bg-zinc-950 dark:bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${isAmbientMuted ? 0 : Math.round(peakMeterData.highPeak * 100)}%`,
                  background: 'linear-gradient(to right, #6366f1, #e879f9)',
                }}
              />
              {peakMeterData.highPeakHold > 0.05 && (
                <div
                  className="absolute top-0 bottom-0 w-[2px] bg-white rounded-full transition-all"
                  style={{ left: `calc(${Math.min(98, Math.round(peakMeterData.highPeakHold * 100))}% - 1px)` }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reactive Volume Progress Track */}
      <div className="w-full h-1 bg-zinc-800 dark:bg-zinc-300 rounded-full mt-2 overflow-hidden">
        <div
          className="h-full transition-all duration-75 rounded-full"
          style={{
            width: `${isAmbientMuted ? 0 : Math.round(currentDisplayVolume * 100)}%`,
            background: isActivelyPlaying
              ? 'linear-gradient(to right, #2563eb, #10b981)'
              : 'linear-gradient(to right, #2563eb, #60a5fa)',
          }}
        />
      </div>
    </div>
  );
};
