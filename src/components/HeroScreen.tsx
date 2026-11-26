import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, Volume2 } from 'lucide-react';
import {
  CapabilityId,
  LanguageCode,
  LanguagePack,
} from '../data/saathiContent';
import {
  checkIsRageClick,
  RecentTap,
  trackHeroEvent,
  VariantType,
} from '../lib/telemetry';
import {
  ChatPromptIcon,
  CreateBadgeIcon,
  ExplainBadgeIcon,
  PlanBadgeIcon,
  SaathiLogo,
  StatusBar,
  VerifiedSealIcon,
} from './Icons';
import { LanguageSelector } from './LanguageSelector';

interface HeroScreenProps {
  instanceId: string;
  variant: VariantType;
  pack: LanguagePack;
  audioUrl?: string | null;
  customVoiceScript?: string;
  onSelectLanguage: (code: LanguageCode) => void;
  onGetStarted?: () => void;
}

const SHOW_VARIANT_B_VOICE_CARD = false;

function CapabilityIcon({ id }: { id: CapabilityId }) {
  if (id === 'plan') return <PlanBadgeIcon />;
  if (id === 'create') return <CreateBadgeIcon />;
  return <ExplainBadgeIcon />;
}

const SPEECH_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  ta: 'ta-IN',
  mr: 'mr-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
};

const TAU = Math.PI * 2;
// Saathi Brand Palette extracted from wordmark & CTA gradient
const SAATHI_MAGENTA_RGB = '214,14,114'; // #D60E72
const SAATHI_ORANGE_RGB = '243,110,16';  // #F36E10
const SAATHI_PURPLE_RGB = '105,41,196';  // #6929C4
const HALO_RING_COLORS = [
  SAATHI_MAGENTA_RGB,
  SAATHI_ORANGE_RGB,
  SAATHI_PURPLE_RGB,
];

function HaloRipplesOrbCanvas({
  isSpeaking,
  size = 272,
}: {
  isSpeaking: boolean;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speakingRef = useRef<boolean>(isSpeaking);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let phase = 0;
    let ripplePhase = 0;
    let speakMix = speakingRef.current ? 1 : 0;
    let lastMs = performance.now();
    let animTime = 0;
    let rafId = 0;

    const drawOrbBody = (cx: number, cy: number, r: number, rot: number) => {
      const grad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
      grad.addColorStop(0, '#F7DDF0');
      grad.addColorStop(1, '#FFF1EA');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);

      const blobs: [string, number, number][] = [
        [SAATHI_MAGENTA_RGB, rot - 2.3, 0.9],
        [SAATHI_ORANGE_RGB, rot + 0.1, 0.84],
        [SAATHI_PURPLE_RGB, rot + 2.35, 0.8],
      ];
      for (const [rgb, angle, alpha] of blobs) {
        const bx = cx + Math.cos(angle) * r * 0.48;
        const by = cy + Math.sin(angle) * r * 0.48;
        const rg = ctx.createRadialGradient(bx, by, 0, bx, by, r * 1.05);
        rg.addColorStop(0, `rgba(${rgb},${alpha})`);
        rg.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = rg;
        ctx.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
      }
    };

    const renderFrame = (nowMs: number) => {
      let dt = (nowMs - lastMs) / 1000;
      lastMs = nowMs;
      if (dt > 0.1 || dt < 0) dt = 0.016;
      if (reduceMotion) dt *= 0.3;

      animTime += dt;
      const targetMix = speakingRef.current ? 1 : 0;
      speakMix += (targetMix - speakMix) * Math.min(1, dt * 6);

      const idleLvl = 0.05 + 0.03 * Math.sin(animTime * 1.5);
      const speakLvl =
        0.2 +
        0.6 *
          Math.abs(
            Math.sin(animTime * 5.2) * Math.sin(animTime * 1.9) +
              0.25 * Math.sin(animTime * 11)
          );
      const l = idleLvl + (speakLvl - idleLvl) * speakMix;

      const spinSpeed = 0.25 + (0.7 - 0.25) * speakMix;
      const rippleSpeed = 0.12 + (0.55 - 0.12) * speakMix;
      phase += dt * spinSpeed;
      ripplePhase += dt * rippleSpeed;

      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const baseRadius = (size / 272) * 78;
      const r = baseRadius * (1 + l * 0.12);
      const maxRingAlpha = 0.26 + (0.52 - 0.26) * speakMix;

      // Halo ripples: 3 concentric Saathi brand rings bounded inside canvas
      for (let i = 0; i < 3; i++) {
        const p = (((ripplePhase + i / 3) % 1) + 1) % 1;
        const ringAlpha = (1 - p) * maxRingAlpha;
        ctx.strokeStyle = `rgba(${HALO_RING_COLORS[i % HALO_RING_COLORS.length]},${ringAlpha})`;
        ctx.lineWidth = Math.max(1.1, (size / 272) * (1.75 + l * 2.5));
        ctx.beginPath();
        ctx.arc(cx, cy, r * (1 + p * 0.54), 0, TAU);
        ctx.stroke();
      }

      // Central rotating Saathi brand gradient orb
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.closePath();
      ctx.clip();
      drawOrbBody(cx, cy, r, phase);
      ctx.restore();

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="pointer-events-none block"
    />
  );
}

export function HeroScreen({
  instanceId,
  variant,
  pack,
  audioUrl,
  customVoiceScript,
  onSelectLanguage,
  onGetStarted,
}: HeroScreenProps) {
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mountTimeRef = useRef<number>(Date.now());
  const recentTapsRef = useRef<RecentTap[]>([]);
  const maxCarouselCardsRef = useRef<number>(1);
  const maxCarouselPctRef = useRef<number>(0);
  const carouselScrollTimerRef = useRef<number | null>(null);
  const voiceMilestonesRef = useRef<Set<number>>(new Set());
  const dragStateRef = useRef<{
    isDragging: boolean;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    isDragging: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });
  const isUserInteractingRef = useRef<boolean>(false);
  const isAutoScrollingRef = useRef<boolean>(false);
  const activeSlideRef = useRef<number>(0);

  // Variant B Voice Assistant state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceNeedsTap, setVoiceNeedsTap] = useState(false);
  const [voiceRatio, setVoiceRatio] = useState(0);
  const voiceProgress = Math.round(voiceRatio * 100);
  const synthTimerRef = useRef<number | null>(null);
  const customAudioRafRef = useRef<number | null>(null);
  const synthElapsedMsRef = useRef<number>(0);
  const synthDurationMsRef = useRef<number>(4500);
  const synthLastTickMsRef = useRef<number>(0);
  const utteranceTokenRef = useRef<number>(0);
  const hasCompletedRef = useRef<boolean>(false);
  const languageSwitchedRef = useRef<boolean>(false);

  const captionViewportRef = useRef<HTMLDivElement | null>(null);
  const captionLineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const captionScrollRafRef = useRef<number | null>(null);
  const captionManualScrollUntilRef = useRef<number>(0);

  // Variant B scenario card preview state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    () => pack.variantB.scenarios[0]?.id || 'attendance-harvest'
  );

  const activeScenario = useMemo(() => {
    return (
      pack.variantB.scenarios.find((s) => s.id === selectedScenarioId) ||
      pack.variantB.scenarios[0]
    );
  }, [pack.variantB.scenarios, selectedScenarioId]);

  const activeCaptionText = useMemo(() => {
    const legacyDefaultScript =
      "Namaste! I'm Saathi, your everyday school companion. Whether you need a classroom plan, a quick activity, or a simple explanation, tap Get Started to begin.";
    if (
      pack.code === 'en' &&
      customVoiceScript &&
      customVoiceScript.trim() &&
      customVoiceScript.trim() !== legacyDefaultScript
    ) {
      return customVoiceScript.trim();
    }
    return pack.variantB.voiceScript || pack.voiceCaption;
  }, [pack.code, pack.voiceCaption, pack.variantB.voiceScript, customVoiceScript]);

  const captionLines = useMemo(() => {
    const clean = activeCaptionText.replace(/\s+/g, ' ').trim();
    if (!clean) return [];

    // Split on sentence delimiters first (Latin + Indic Danda), then break long clauses cleanly
    const rawSentences = clean.match(/[^.!?।]+[.!?।]*/g) || [clean];
    const chunks: string[] = [];

    for (const sentence of rawSentences) {
      const s = sentence.trim();
      if (!s) continue;
      if (s.length <= 42) {
        chunks.push(s);
        continue;
      }

      // Split long sentences along commas or natural phrase lengths (~36 chars)
      const commaParts = s.split(/(?<=,)\s+/);
      for (const part of commaParts) {
        if (part.length <= 40) {
          chunks.push(part);
        } else {
          const words = part.split(/\s+/);
          let buf = '';
          for (const w of words) {
            const candidate = buf ? `${buf} ${w}` : w;
            if (candidate.length > 36 && buf) {
              chunks.push(buf);
              buf = w;
            } else {
              buf = candidate;
            }
          }
          if (buf) chunks.push(buf);
        }
      }
    }

    // Merge tiny trailing/leading single-word fragments unless punctuation makes it intentional
    const normalizedChunks: string[] = [];
    for (const chunk of chunks) {
      const prev = normalizedChunks[normalizedChunks.length - 1];
      if (
        prev &&
        prev.length + 1 + chunk.length <= 40 &&
        !/[.!?।]$/.test(prev)
      ) {
        normalizedChunks[normalizedChunks.length - 1] = `${prev} ${chunk}`;
      } else {
        normalizedChunks.push(chunk);
      }
    }

    const weights = normalizedChunks.map((text) => {
      const spokenChars = Math.max(4, text.replace(/\s+/g, '').length);
      const pauseBeat = /[.!?।]$/.test(text) ? 7 : /,$/.test(text) ? 3 : 1;
      return spokenChars + pauseBeat;
    });
    const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;

    let cum = 0;
    return normalizedChunks.map((text, idx) => {
      const startRatio = cum / totalWeight;
      cum += weights[idx];
      const endRatio = cum / totalWeight;
      return {
        id: idx,
        text,
        words: text.split(/\s+/).filter(Boolean),
        startRatio,
        endRatio,
      };
    });
  }, [activeCaptionText]);

  const captionWords = useMemo(
    () => activeCaptionText.split(/\s+/).filter(Boolean),
    [activeCaptionText]
  );

  const activeCaptionTextRef = useRef<string>(activeCaptionText);
  const captionWordsRef = useRef<string[]>(captionWords);
  activeCaptionTextRef.current = activeCaptionText;
  captionWordsRef.current = captionWords;

  // Track hero_view, periodic live heartbeats, and hero_dwell
  useEffect(() => {
    mountTimeRef.current = Date.now();
    trackHeroEvent({
      instanceId,
      variant,
      type: 'hero_view',
      language: pack.code,
      targetZone: 'hero_screen',
    });

    const heartbeatInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        trackHeroEvent({
          instanceId,
          variant,
          type: 'hero_heartbeat',
          language: pack.code,
          targetZone: 'hero_screen',
          dwellMs: Date.now() - mountTimeRef.current,
        });
      }
    }, 25000);

    const flushDwell = () => {
      const dwellMs = Date.now() - mountTimeRef.current;
      if (dwellMs > 400) {
        trackHeroEvent(
          {
            instanceId,
            variant,
            type: 'hero_dwell',
            language: pack.code,
            targetZone: 'hero_screen',
            dwellMs,
          },
          true
        );
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushDwell();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(heartbeatInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      flushDwell();
    };
    // Track per mounted instance+variant session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instanceId, variant]);

  // Variant A: Silky-smooth rAF-eased auto-advancing carousel
  const animRafRef = useRef<number | null>(null);

  const cancelCarouselAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    const el = carouselRef.current;
    if (el) {
      el.style.scrollSnapType = '';
    }
    isAutoScrollingRef.current = false;
  }, []);

  useEffect(() => {
    if (variant !== 'A') return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const totalRealCards = pack.prompts.length;
    if (totalRealCards <= 1) return;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animateScrollLeft = (
      el: HTMLDivElement,
      targetLeft: number,
      durationMs: number,
      onComplete?: () => void
    ) => {
      cancelCarouselAnim();
      const startLeft = el.scrollLeft;
      const distance = targetLeft - startLeft;
      if (Math.abs(distance) < 1) {
        onComplete?.();
        return;
      }

      isAutoScrollingRef.current = true;
      // Temporarily suspend CSS scroll-snap so it never fights the smooth rAF glide
      el.style.scrollSnapType = 'none';
      const startTime = performance.now();

      const step = (now: number) => {
        if (isUserInteractingRef.current || dragStateRef.current.isDragging) {
          cancelCarouselAnim();
          return;
        }
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeInOutCubic(progress);
        el.scrollLeft = startLeft + distance * eased;

        if (progress < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          el.scrollLeft = targetLeft;
          el.style.scrollSnapType = '';
          animRafRef.current = null;
          isAutoScrollingRef.current = false;
          onComplete?.();
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    };

    const intervalId = window.setInterval(() => {
      const el = carouselRef.current;
      if (!el || isUserInteractingRef.current || dragStateRef.current.isDragging) {
        return;
      }

      const cards = el.children;
      if (cards.length <= totalRealCards) return;

      if (activeSlideRef.current >= totalRealCards) {
        el.style.scrollSnapType = 'none';
        el.scrollLeft = 0;
        el.style.scrollSnapType = '';
        activeSlideRef.current = 0;
      }

      const nextIndex = activeSlideRef.current + 1;
      const targetCard = cards[nextIndex] as HTMLElement | undefined;
      if (!targetCard) return;

      const targetLeft = Math.max(0, targetCard.offsetLeft - 20);
      activeSlideRef.current = nextIndex;

      animateScrollLeft(el, targetLeft, 850, () => {
        // After gliding smoothly onto cloned Card 1 (with cloned Card 2 peeking),
        // silently reset scrollLeft to 0 for an invisible infinite loop
        if (nextIndex >= totalRealCards) {
          const container = carouselRef.current;
          if (!container) return;
          isAutoScrollingRef.current = true;
          container.style.scrollSnapType = 'none';
          container.scrollLeft = 0;
          activeSlideRef.current = 0;
          window.requestAnimationFrame(() => {
            if (carouselRef.current) {
              carouselRef.current.style.scrollSnapType = '';
            }
            isAutoScrollingRef.current = false;
          });
        }
      });
    }, 3400);

    return () => {
      window.clearInterval(intervalId);
      cancelCarouselAnim();
    };
  }, [variant, pack.prompts.length, cancelCarouselAnim]);

  const clearSynthTimer = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (customAudioRafRef.current !== null) {
      window.cancelAnimationFrame(customAudioRafRef.current);
      customAudioRafRef.current = null;
    }
  }, []);

  const cancelSpeechSynth = useCallback(() => {
    utteranceTokenRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    clearSynthTimer();
  }, [clearSynthTimer]);

  const pauseVoicePlayback = useCallback(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.pause();
    }
    if (synthTimerRef.current !== null) {
      const now = Date.now();
      synthElapsedMsRef.current = Math.min(
        synthDurationMsRef.current,
        synthElapsedMsRef.current + Math.max(0, now - synthLastTickMsRef.current)
      );
    }
    cancelSpeechSynth();
    setIsSpeaking(false);
    setIsPaused(true);
  }, [audioUrl, cancelSpeechSynth]);

  const resetVoicePlayback = useCallback(() => {
    cancelSpeechSynth();
    if (captionScrollRafRef.current !== null) {
      window.cancelAnimationFrame(captionScrollRafRef.current);
      captionScrollRafRef.current = null;
    }
    captionManualScrollUntilRef.current = 0;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    synthElapsedMsRef.current = 0;
    hasCompletedRef.current = false;
    voiceMilestonesRef.current.clear();
    setVoiceRatio(0);
    setIsSpeaking(false);
    setIsPaused(false);
    if (captionViewportRef.current) {
      captionViewportRef.current.scrollTop = 0;
    }
  }, [cancelSpeechSynth]);

  const recordVoiceMilestone = useCallback(
    (pct: number) => {
      for (const m of [25, 50, 75]) {
        if (pct >= m && !voiceMilestonesRef.current.has(m)) {
          voiceMilestonesRef.current.add(m);
          trackHeroEvent({
            instanceId,
            variant: 'B',
            type: 'voice_progress',
            language: pack.code,
            targetZone: 'voice_orb',
            audioPct: m,
          });
        }
      }
    },
    [instanceId, pack.code]
  );

  const playOrResumeVoice = useCallback(
    async (
      fromBeginning: boolean,
      triggeredByUser: boolean,
      coords?: { xPct: number; yPct: number },
      metaLabel?: string
    ) => {
      if (variant !== 'B') return;

      const shouldRestart = fromBeginning || hasCompletedRef.current;
      if (shouldRestart) {
        resetVoicePlayback();
      }

      // 1. Custom uploaded audio playback with native pause/resume timestamp
      if (audioUrl && audioRef.current) {
        try {
          if (shouldRestart) {
            audioRef.current.currentTime = 0;
          }
          await audioRef.current.play();
          hasCompletedRef.current = false;
          setIsSpeaking(true);
          setIsPaused(false);
          setVoiceNeedsTap(false);

          // Throttled (~60ms) rAF progress loop for smooth lyric sync without 60fps React re-renders
          let lastSyncMs = 0;
          const pollAudioRatio = (nowMs: number) => {
            const audio = audioRef.current;
            if (!audio || audio.paused || audio.ended) return;
            if (nowMs - lastSyncMs >= 58 && audio.duration && Number.isFinite(audio.duration)) {
              lastSyncMs = nowMs;
              const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
              setVoiceRatio(ratio);
              recordVoiceMilestone(Math.round(ratio * 100));
            }
            customAudioRafRef.current = window.requestAnimationFrame(pollAudioRatio);
          };
          customAudioRafRef.current = window.requestAnimationFrame(pollAudioRatio);

          trackHeroEvent({
            instanceId,
            variant: 'B',
            type: 'voice_play',
            language: pack.code,
            targetZone: 'voice_orb',
            xPct: coords?.xPct ?? 50,
            yPct: coords?.yPct ?? 55,
            meta:
              metaLabel ||
              (shouldRestart
                ? triggeredByUser
                  ? 'Started custom audio'
                  : 'Auto-started custom audio'
                : 'Resumed custom audio from pause'),
          });
          return;
        } catch {
          // Browser blocked unmuted autoplay until user gesture
          setIsSpeaking(false);
          setIsPaused(false);
          setVoiceNeedsTap(true);
          return;
        }
      }

      // 2. Built-in localized speech synthesis + synchronized progressive captions
      const words = captionWordsRef.current;
      const totalMs = Math.max(3800, words.length * 360);
      synthDurationMsRef.current = totalMs;

      const startElapsed = shouldRestart ? 0 : synthElapsedMsRef.current;
      synthElapsedMsRef.current = startElapsed;
      synthLastTickMsRef.current = Date.now();
      hasCompletedRef.current = false;

      const startRatio = Math.min(0.99, Math.max(0, startElapsed / totalMs));
      const startPct = Math.round(startRatio * 100);
      setVoiceRatio(startRatio);
      setIsSpeaking(true);
      setIsPaused(false);
      setVoiceNeedsTap(false);

      trackHeroEvent({
        instanceId,
        variant: 'B',
        type: 'voice_play',
        language: pack.code,
        targetZone: 'voice_orb',
        xPct: coords?.xPct ?? 50,
        yPct: coords?.yPct ?? 55,
        audioPct: startPct,
        meta:
          metaLabel ||
          (startElapsed > 0
            ? 'Resumed voice from pause'
            : triggeredByUser
              ? 'Started voice playback'
              : 'Auto-started voice playback'),
      });

      const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
      const token = ++utteranceTokenRef.current;
      let ttsStarted = false;
      let speechPlaybackMs = 0;

      if (canSpeak) {
        try {
          window.speechSynthesis.cancel();
          const startWordIdx =
            words.length > 0
              ? Math.min(words.length - 1, Math.floor((startElapsed / totalMs) * words.length))
              : 0;
          const prefixText =
            startWordIdx > 0 && words.length > 0
              ? words.slice(0, startWordIdx).join(' ')
              : '';
          const textToSpeak =
            startWordIdx > 0 && words.length > 0
              ? words.slice(startWordIdx).join(' ')
              : activeCaptionTextRef.current;
          const fullCharLen = Math.max(1, activeCaptionTextRef.current.length);
          const baseCharOffset = prefixText ? prefixText.length + 1 : 0;

          const utter = new SpeechSynthesisUtterance(textToSpeak);
          utter.lang = SPEECH_LOCALE_MAP[pack.code] || 'en-IN';
          utter.rate = 0.96;

          utter.onstart = () => {
            if (token !== utteranceTokenRef.current) return;
            ttsStarted = true;
          };

          utter.onboundary = (ev) => {
            if (token !== utteranceTokenRef.current) return;
            ttsStarted = true;
            if (typeof ev.charIndex === 'number') {
              const boundaryRatio = Math.min(
                0.98,
                Math.max(0, (baseCharOffset + ev.charIndex) / fullCharLen)
              );
              const targetMs = boundaryRatio * synthDurationMsRef.current;
              synthElapsedMsRef.current = synthElapsedMsRef.current * 0.35 + targetMs * 0.65;
            }
          };

          utter.onend = () => {
            if (token !== utteranceTokenRef.current) return;
            clearSynthTimer();
            synthElapsedMsRef.current = synthDurationMsRef.current;
            hasCompletedRef.current = true;
            setVoiceRatio(1);
            setIsSpeaking(false);
            setIsPaused(false);
            trackHeroEvent({
              instanceId,
              variant: 'B',
              type: 'voice_complete',
              language: pack.code,
              targetZone: 'voice_orb',
              audioPct: 100,
            });
          };

          utter.onerror = (ev) => {
            if (token !== utteranceTokenRef.current) return;
            ttsStarted = false;
            if (!triggeredByUser && ev.error === 'not-allowed') {
              clearSynthTimer();
              synthElapsedMsRef.current = startElapsed;
              setVoiceRatio(startRatio);
              setIsSpeaking(false);
              setIsPaused(false);
              setVoiceNeedsTap(true);
            }
          };

          window.speechSynthesis.speak(utter);
        } catch {
          ttsStarted = false;
        }
      }

      clearSynthTimer();
      synthTimerRef.current = window.setInterval(() => {
        const now = Date.now();
        const delta = Math.max(0, now - synthLastTickMsRef.current);
        synthLastTickMsRef.current = now;
        speechPlaybackMs += delta;

        const maxClockMs =
          ttsStarted && speechPlaybackMs < synthDurationMsRef.current * 1.75
            ? synthDurationMsRef.current * 0.965
            : synthDurationMsRef.current;

        synthElapsedMsRef.current = Math.min(maxClockMs, synthElapsedMsRef.current + delta);

        const ratio = Math.min(1, synthElapsedMsRef.current / synthDurationMsRef.current);
        const pct = Math.round(ratio * 100);
        setVoiceRatio(ratio);
        recordVoiceMilestone(pct);

        if (pct >= 100) {
          clearSynthTimer();
          utteranceTokenRef.current += 1;
          hasCompletedRef.current = true;
          setVoiceRatio(1);
          setIsSpeaking(false);
          setIsPaused(false);
          trackHeroEvent({
            instanceId,
            variant: 'B',
            type: 'voice_complete',
            language: pack.code,
            targetZone: 'voice_orb',
            audioPct: 100,
          });
        }
      }, 60);
    },
    [
      variant,
      audioUrl,
      instanceId,
      pack.code,
      resetVoicePlayback,
      clearSynthTimer,
      recordVoiceMilestone,
    ]
  );

  // Auto-start speaking on Variant B landing, and restart from the beginning on language switch
  useEffect(() => {
    if (variant !== 'B' || !SHOW_VARIANT_B_VOICE_CARD) {
      resetVoicePlayback();
      return;
    }
    const switchedLanguage = languageSwitchedRef.current;
    languageSwitchedRef.current = false;
    playOrResumeVoice(
      true,
      switchedLanguage,
      undefined,
      switchedLanguage ? 'Restarted voice on language switch' : 'Auto-started voice playback'
    );
    return () => {
      resetVoicePlayback();
    };
  }, [variant, audioUrl, pack.code, customVoiceScript, resetVoicePlayback, playOrResumeVoice]);

  function getNormalizedCoords(clientX: number, clientY: number) {
    const el = heroContainerRef.current;
    if (!el) return { xPct: 50, yPct: 50 };
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return {
      xPct: Number(xPct.toFixed(1)),
      yPct: Number(yPct.toFixed(1)),
    };
  }

  function handleContainerClick(e: React.MouseEvent<HTMLDivElement>) {
    if (dragStateRef.current.didDrag) {
      dragStateRef.current.didDrag = false;
      return;
    }

    const target = e.target as HTMLElement;
    if (target.closest('[data-telemetry-interactive="true"]')) {
      return;
    }

    const zoneEl = target.closest('[data-telemetry-zone]') as HTMLElement | null;
    const zone = zoneEl?.dataset.telemetryZone || 'hero_whitespace';
    const { xPct, yPct } = getNormalizedCoords(e.clientX, e.clientY);
    const { isRage, updatedTaps } = checkIsRageClick(
      recentTapsRef.current,
      e.clientX,
      e.clientY
    );
    recentTapsRef.current = updatedTaps;

    trackHeroEvent({
      instanceId,
      variant,
      type: 'dead_click',
      language: pack.code,
      targetZone: zone,
      xPct,
      yPct,
      isRageClick: isRage,
      meta: isRage ? 'Rage tap on static element' : 'Tap on non-clickable UI',
    });
  }

  function handleLanguageOpen(e: React.MouseEvent<HTMLButtonElement>) {
    const { xPct, yPct } = getNormalizedCoords(e.clientX, e.clientY);
    trackHeroEvent({
      instanceId,
      variant,
      type: 'language_dropdown_open',
      language: pack.code,
      targetZone: 'language_selector',
      xPct,
      yPct,
    });
  }

  function handleLanguageSelect(
    nextCode: LanguageCode,
    e?: React.MouseEvent<HTMLButtonElement>
  ) {
    const coords = e ? getNormalizedCoords(e.clientX, e.clientY) : { xPct: 78, yPct: 9.5 };
    if (nextCode !== pack.code) {
      languageSwitchedRef.current = true;
      trackHeroEvent({
        instanceId,
        variant,
        type: 'language_change',
        language: nextCode,
        fromLang: pack.code,
        toLang: nextCode,
        targetZone: 'language_selector',
        xPct: coords.xPct,
        yPct: coords.yPct,
      });
    }
    onSelectLanguage(nextCode);
  }

  function handleCtaClick(e: React.MouseEvent<HTMLButtonElement>) {
    const { xPct, yPct } = getNormalizedCoords(e.clientX, e.clientY);
    const dwellMs = Date.now() - mountTimeRef.current;
    trackHeroEvent(
      {
        instanceId,
        variant,
        type: 'cta_click',
        language: pack.code,
        targetZone: 'primary_cta',
        xPct,
        yPct,
        dwellMs,
        meta: 'Navigate -> Saathi Home Screen',
      },
      true
    );
    onGetStarted?.();
  }

  function handleOrbClick(e: React.MouseEvent<HTMLButtonElement>) {
    const coords = getNormalizedCoords(e.clientX, e.clientY);
    if (isSpeaking) {
      pauseVoicePlayback();
    } else if (hasCompletedRef.current || voiceProgress >= 100) {
      playOrResumeVoice(true, true, coords, 'Replayed voice from beginning');
    } else {
      playOrResumeVoice(
        false,
        true,
        coords,
        isPaused ? 'Resumed voice from pause' : 'Started voice playback'
      );
    }
  }

  function handleCarouselScroll() {
    const el = carouselRef.current;
    if (!el) return;

    const firstCard = el.children[0] as HTMLElement | undefined;
    const cardStep = firstCard ? firstCard.offsetWidth + 12 : Math.max(1, el.clientWidth);
    const approxIndex = Math.round(el.scrollLeft / cardStep);
    activeSlideRef.current = Math.min(pack.prompts.length, Math.max(0, approxIndex));

    if (isAutoScrollingRef.current) {
      return;
    }

    const totalCards = pack.prompts.length || 4;
    const realMaxScroll = Math.max(1, cardStep * Math.max(1, totalCards - 1));
    const pct = Math.min(100, Math.round((el.scrollLeft / realMaxScroll) * 100));
    const cardsReached = Math.min(
      totalCards,
      Math.max(1, 1 + Math.round((pct / 100) * (totalCards - 1)))
    );

    if (pct > maxCarouselPctRef.current) {
      maxCarouselPctRef.current = pct;
    }
    if (cardsReached > maxCarouselCardsRef.current) {
      maxCarouselCardsRef.current = cardsReached;
    }

    if (carouselScrollTimerRef.current) {
      window.clearTimeout(carouselScrollTimerRef.current);
    }

    carouselScrollTimerRef.current = window.setTimeout(() => {
      if (maxCarouselPctRef.current >= 5) {
        trackHeroEvent({
          instanceId,
          variant: 'A',
          type: 'carousel_scroll',
          language: pack.code,
          targetZone: 'prompt_carousel',
          scrollPct: maxCarouselPctRef.current,
          cardsReached: maxCarouselCardsRef.current,
        });
      }
    }, 350);
  }

  function handleCarouselWheel(e: React.WheelEvent<HTMLDivElement>) {
    cancelCarouselAnim();
    const el = carouselRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) {
      el.scrollLeft += e.deltaY;
    }
  }

  function handleCarouselPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    cancelCarouselAnim();
    isUserInteractingRef.current = true;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = carouselRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    };
  }

  function handleCarouselPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStateRef.current.isDragging) return;
    const el = carouselRef.current;
    if (!el) return;
    const delta = e.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 5) {
      dragStateRef.current.didDrag = true;
    }
    el.scrollLeft = dragStateRef.current.startScrollLeft - delta;
  }

  function handleCarouselPointerUp() {
    dragStateRef.current.isDragging = false;
    isUserInteractingRef.current = false;
  }

  const activeLineIndex = useMemo(() => {
    if (captionLines.length === 0) return 0;
    if (voiceRatio >= 0.995) return captionLines.length - 1;
    const found = captionLines.findIndex(
      (line) => voiceRatio >= line.startRatio && voiceRatio < line.endRatio
    );
    return found >= 0 ? found : captionLines.length - 1;
  }, [captionLines, voiceRatio]);

  // Smoothly auto-scroll the synced lyric viewport to center the active spoken line
  useEffect(() => {
    if (variant !== 'B') return;
    if (Date.now() < captionManualScrollUntilRef.current) return;

    const viewport = captionViewportRef.current;
    const lineEl = captionLineRefs.current[activeLineIndex];
    if (!viewport || !lineEl) return;

    const targetTop = Math.max(
      0,
      lineEl.offsetTop - viewport.clientHeight / 2 + lineEl.offsetHeight / 2
    );

    if (captionScrollRafRef.current !== null) {
      window.cancelAnimationFrame(captionScrollRafRef.current);
      captionScrollRafRef.current = null;
    }

    const startTop = viewport.scrollTop;
    const distance = targetTop - startTop;
    if (Math.abs(distance) < 1) return;

    const durationMs = 420;
    const startTime = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (now: number) => {
      if (Date.now() < captionManualScrollUntilRef.current) {
        captionScrollRafRef.current = null;
        return;
      }
      const p = Math.min(1, (now - startTime) / durationMs);
      viewport.scrollTop = startTop + distance * easeOutCubic(p);
      if (p < 1) {
        captionScrollRafRef.current = window.requestAnimationFrame(step);
      } else {
        captionScrollRafRef.current = null;
      }
    };

    captionScrollRafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (captionScrollRafRef.current !== null) {
        window.cancelAnimationFrame(captionScrollRafRef.current);
        captionScrollRafRef.current = null;
      }
    };
  }, [variant, activeLineIndex, pack.code]);

  return (
    <div
      ref={heroContainerRef}
      onClick={handleContainerClick}
      className="no-scrollbar flex h-full min-h-full w-full flex-col overflow-y-auto bg-[#F6F6F6] text-[#201E22]"
    >
      {/* Hidden Audio Element for Variant B custom audio playback */}
      {variant === 'B' && SHOW_VARIANT_B_VOICE_CARD && audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
          onTimeUpdate={() => {
            const audio = audioRef.current;
            if (!audio || !audio.duration) return;
            const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
            setVoiceRatio(ratio);
            recordVoiceMilestone(Math.round(ratio * 100));
          }}
          onEnded={() => {
            if (customAudioRafRef.current !== null) {
              window.cancelAnimationFrame(customAudioRafRef.current);
              customAudioRafRef.current = null;
            }
            hasCompletedRef.current = true;
            setVoiceRatio(1);
            setIsSpeaking(false);
            setIsPaused(false);
            trackHeroEvent({
              instanceId,
              variant: 'B',
              type: 'voice_complete',
              language: pack.code,
              targetZone: 'voice_orb',
              audioPct: 100,
            });
          }}
        />
      )}

      {/* Mobile Status Bar */}
      <StatusBar />

      {/* Header (Only Language Selector is clickable) */}
      <header
        data-telemetry-zone="hero_header"
        className="flex w-full shrink-0 items-center justify-between border-b border-[#EFEFEF] px-[20px] pt-[23px] pb-[10px]"
      >
        <div data-telemetry-zone="saathi_logo">
          <SaathiLogo brandName={pack.brandName} />
        </div>
        <LanguageSelector
          currentLanguage={pack}
          onOpenDropdown={handleLanguageOpen}
          onSelectLanguage={handleLanguageSelect}
        />
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col">
        {variant === 'A' ? (
          <>
            {/* Variant A Hero Copy (Control Baseline) */}
            <section className="px-[20px] pt-[28px]" data-telemetry-zone="hero_title">
              <h1 className="text-[18.5px] font-bold leading-[1.28] tracking-[-0.015em] text-[#201E22]">
                {pack.heroTitle}
              </h1>
              <p className="mt-[11px] text-[14px] font-normal leading-[1.5] text-[#737373]">
                {pack.heroSubtitle}
              </p>

              {/* Trusted Social Proof Pill (Non-clickable) */}
              <div className="mt-[22px]">
                <div
                  data-telemetry-zone="trusted_badge"
                  className="saathi-trusted-pill inline-flex h-[34px] max-w-full items-center gap-[8px] rounded-full px-[12px] select-none"
                >
                  <VerifiedSealIcon className="h-[19px] w-[19px] shrink-0" />
                  <span className="truncate text-[13px] font-semibold leading-none tracking-[-0.01em] text-[#231C26]">
                    {pack.trustedText}
                  </span>
                </div>
              </div>
            </section>

            {/* Variant A: Grouped 3-Item Capability Card (Strictly Non-clickable) */}
            <section className="mt-[21px] px-[20px]" aria-label="Saathi capabilities">
              <div className="overflow-hidden rounded-[16px] border border-[#EEEEEE] bg-white divide-y divide-[#EEEEEE]">
                {pack.capabilities.map((item) => (
                  <div
                    key={item.id}
                    data-telemetry-zone={`capability_${item.id}`}
                    className="flex w-full flex-col items-start px-[16px] pt-[15px] pb-[15px] text-left select-none"
                  >
                    <span className="inline-flex h-[26px] items-center gap-[6px] rounded-full bg-[#F4EFFE] px-[10px] text-[#6929C4]">
                      <CapabilityIcon id={item.id} />
                      <span className="whitespace-nowrap text-[11px] font-bold uppercase leading-none tracking-[0.04em]">
                        {item.badge}
                      </span>
                    </span>
                    <span className="mt-[10px] text-[14.5px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#201E22]">
                      {item.title}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Variant A: Auto-Advancing Scrollable Prompt Carousel (Cards Non-clickable) */}
            <section
              className="mt-[29px]"
              aria-label={pack.sectionHeading}
              data-telemetry-zone="prompt_carousel"
            >
              <h2 className="px-[20px] text-[16px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#201E22]">
                {pack.sectionHeading}
              </h2>

              <div
                ref={carouselRef}
                onScroll={handleCarouselScroll}
                onWheel={handleCarouselWheel}
                onMouseEnter={() => {
                  isUserInteractingRef.current = true;
                  cancelCarouselAnim();
                }}
                onMouseLeave={() => {
                  isUserInteractingRef.current = false;
                  dragStateRef.current.isDragging = false;
                }}
                onTouchStart={() => {
                  isUserInteractingRef.current = true;
                  cancelCarouselAnim();
                }}
                onTouchEnd={() => {
                  isUserInteractingRef.current = false;
                }}
                onPointerDown={handleCarouselPointerDown}
                onPointerMove={handleCarouselPointerMove}
                onPointerUp={handleCarouselPointerUp}
                onPointerCancel={handleCarouselPointerUp}
                className="no-scrollbar mt-[13px] flex cursor-grab snap-x snap-mandatory scroll-pl-[20px] gap-[12px] overflow-x-auto px-[20px] pb-[2px] active:cursor-grabbing"
              >
                {[
                  ...pack.prompts,
                  ...pack.prompts.slice(0, 2).map((p, idx) => ({
                    ...p,
                    id: `${p.id}-loop-${idx}`,
                  })),
                ].map((prompt, index) => {
                  const realIndex = index % pack.prompts.length;
                  return (
                    <div
                      key={prompt.id}
                      data-telemetry-zone={`carousel_card_${realIndex + 1}`}
                      className="flex min-h-[66px] w-[calc(100%-8px)] shrink-0 snap-start items-center gap-[18px] rounded-[16px] border border-[#E0E0E0] bg-[#EEEEEE] px-[20px] py-[13px] text-left select-none"
                    >
                      <ChatPromptIcon className="h-[22px] w-[22px] shrink-0" />
                      <span className="text-[14.5px] font-medium leading-[1.36] tracking-[-0.005em] text-[#201E22]">
                        {prompt.question}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Bottom Primary CTA (Navigates to Saathi Home Screen) */}
            <div className="mt-auto px-[20px] pt-[28px] pb-[31px]">
              <button
                type="button"
                data-telemetry-interactive="true"
                data-telemetry-zone="primary_cta"
                onClick={handleCtaClick}
                className="saathi-cta-gradient flex h-[58px] w-full cursor-pointer items-center justify-center rounded-full text-[17px] font-semibold tracking-[0.005em] text-white transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4] focus-visible:ring-offset-2"
              >
                {pack.ctaText}
              </button>
            </div>
          </>
        ) : (
          /* Variant B: PRD-Grounded Hero + Voice Companion + Recreated Text Cards + Scenario Output Preview */
          <>
            {/* 1. Variant B Hero Value Proposition */}
            <section className="px-[20px] pt-[20px]" data-telemetry-zone="hero_title">
              <h1
                style={{ textWrap: 'balance' }}
                className="text-[20.5px] font-bold leading-[1.24] tracking-[-0.02em] text-[#201E22]"
              >
                {pack.variantB.heroTitle}
              </h1>
              <p className="mt-[8px] text-[13.5px] font-normal leading-[1.48] text-[#585461]">
                {pack.variantB.heroSubtitle}
              </p>

              {/* Clean Unboxed Trust Metadata (Zero-Pill Discipline) */}
              <div
                data-telemetry-zone="trusted_badge"
                className="mt-[12px] flex items-center gap-[7px] select-none"
              >
                <VerifiedSealIcon className="h-[16px] w-[16px] shrink-0" />
                <span className="text-[12.5px] font-semibold leading-snug tracking-[-0.01em] text-[#2A2433]">
                  {pack.variantB.trustedText}
                </span>
              </div>
            </section>

            {/* 2. Compact Interactive Voice Companion Card (hidden for this version) */}
            {SHOW_VARIANT_B_VOICE_CARD && (
              <section className="mt-[16px] px-[20px]" aria-label="Saathi voice introduction">
                <div className="flex items-center gap-[12px] rounded-[18px] border border-[#E6E3EE] bg-white px-[12px] py-[10px]">
                <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center">
                  <HaloRipplesOrbCanvas isSpeaking={isSpeaking} size={86} />
                  <button
                    type="button"
                    data-telemetry-interactive="true"
                    data-telemetry-zone="voice_orb"
                    onClick={handleOrbClick}
                    aria-label={
                      isSpeaking
                        ? 'Pause Saathi voice introduction'
                        : 'Play Saathi voice introduction'
                    }
                    className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center rounded-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4]"
                  >
                    <span className="flex h-[28px] w-[28px] items-center justify-center rounded-full bg-white/90 text-[#6929C4] shadow-xs transition-transform active:scale-95">
                      {isSpeaking ? (
                        <Pause className="h-[13px] w-[13px] fill-current" />
                      ) : (
                        <Play className="ml-[1px] h-[13px] w-[13px] fill-current" />
                      )}
                    </span>
                  </button>
                </div>

                <div className="min-w-0 flex-1" data-telemetry-zone="voice_caption">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold tracking-[-0.01em] text-[#201E22]">
                      {pack.variantB.voiceLabel}
                    </span>
                    <button
                      type="button"
                      data-telemetry-interactive="true"
                      data-telemetry-zone="voice_orb"
                      onClick={handleOrbClick}
                      className="inline-flex min-h-[28px] shrink-0 cursor-pointer items-center gap-[4px] text-[11.5px] font-semibold text-[#6929C4] hover:underline focus-visible:outline-none"
                    >
                      <Volume2 className="h-[13px] w-[13px]" />
                      <span>
                        {isSpeaking
                          ? pack.variantB.voiceListeningHint
                          : isPaused
                            ? pack.variantB.voicePausedHint
                            : pack.variantB.voiceTapHint}
                      </span>
                    </button>
                  </div>

                  {/* Synced Word-Highlighted Spoken Transcript */}
                  <div
                    ref={captionViewportRef}
                    onWheel={() => {
                      captionManualScrollUntilRef.current = Date.now() + 2500;
                    }}
                    onTouchStart={() => {
                      captionManualScrollUntilRef.current = Date.now() + 2500;
                    }}
                    style={{
                      maskImage:
                        'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
                    }}
                    className="no-scrollbar mt-[4px] h-[54px] w-full overflow-y-auto py-[10px] select-none"
                  >
                    <div className="flex flex-col gap-[6px]">
                      {captionLines.map((line, idx) => {
                        const isCurrent = idx === activeLineIndex;
                        const isPast = idx < activeLineIndex;
                        const lineSpan = Math.max(0.001, line.endRatio - line.startRatio);
                        const subProgress = isCurrent
                          ? Math.min(1, Math.max(0, (voiceRatio - line.startRatio) / lineSpan))
                          : 0;
                        const activeWordsInLine = isCurrent
                          ? isSpeaking || voiceRatio > line.startRatio
                            ? Math.max(1, Math.ceil(subProgress * line.words.length))
                            : 0
                          : 0;

                        return (
                          <p
                            key={`${pack.code}-${line.id}`}
                            ref={(el) => {
                              captionLineRefs.current[idx] = el;
                            }}
                            className={`text-[12.5px] leading-[1.38] transition-colors duration-200 ${
                              isCurrent
                                ? 'font-semibold text-[#18151F]'
                                : isPast
                                  ? 'font-medium text-[#8C8896]'
                                  : 'font-medium text-[#84808E]'
                            }`}
                          >
                            {isCurrent
                              ? line.words.map((word, wIdx) => {
                                  const reached = wIdx < activeWordsInLine;
                                  return (
                                    <span
                                      key={wIdx}
                                      className={`transition-colors duration-150 ${
                                        reached ? 'text-[#18151F]' : 'text-[#6E6A78]'
                                      }`}
                                    >
                                      {word}
                                      {wIdx < line.words.length - 1 ? ' ' : ''}
                                    </span>
                                  );
                                })
                              : line.text}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              </section>
            )}

            {/* 3. Recreated Core PRD Text Cards: One Companion, Two Ways to Help */}
            <section
              className="mt-[20px] px-[20px]"
              aria-label={pack.variantB.cardsHeading}
              data-telemetry-zone="variant_b_cards"
            >
              <h2 className="text-[15.5px] font-bold leading-[1.28] tracking-[-0.015em] text-[#201E22]">
                {pack.variantB.cardsHeading}
              </h2>
              <p className="mt-[3px] text-[12.5px] leading-[1.4] text-[#635F6B]">
                {pack.variantB.cardsSubheading}
              </p>

              <div className="mt-[10px] divide-y divide-[#EFEFF4] overflow-hidden rounded-[18px] border border-[#E6E3EE] bg-white">
                {pack.variantB.cards.map((card) => (
                  <div
                    key={card.id}
                    data-telemetry-zone={`variant_b_card_${card.id}`}
                    className="px-[16px] py-[14px] text-left select-none"
                  >
                    <div className="text-[11.5px] font-semibold tracking-[0.01em] text-[#6929C4]">
                      {card.kicker}
                    </div>
                    <h3 className="mt-[4px] text-[14.5px] font-semibold leading-[1.32] tracking-[-0.01em] text-[#201E22]">
                      {card.title}
                    </h3>
                    <p className="mt-[4px] text-[12.5px] leading-[1.48] text-[#585461]">
                      {card.description}
                    </p>
                    <p className="mt-[7px] text-[12px] font-medium leading-[1.4] text-[#3E3847]">
                      {card.example}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. 4-Step Symptom-to-Action Strip */}
            <section
              className="mt-[16px] px-[20px]"
              aria-label={pack.variantB.flowHeading}
              data-telemetry-zone="variant_b_flow_steps"
            >
              <div className="mb-[7px] text-[12.5px] font-semibold text-[#4B4754]">
                {pack.variantB.flowHeading}
              </div>
              <div className="grid grid-cols-4 divide-x divide-[#EFEFF4] rounded-[16px] border border-[#E6E3EE] bg-white py-[10px] select-none">
                {pack.variantB.flowSteps.map((s) => (
                  <div key={s.step} className="flex flex-col px-[8px] text-center">
                    <span className="font-telemetry-mono text-[10.5px] font-semibold text-[#6929C4]">
                      {s.step}
                    </span>
                    <span className="mt-[2px] text-[12.5px] font-bold leading-tight text-[#201E22]">
                      {s.label}
                    </span>
                    <span className="mt-[2px] text-[10.5px] leading-tight text-[#635F6B]">
                      {s.detail}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Interactive PRD Scenario Deck + Live Saathi Output Preview */}
            <section
              className="mt-[22px]"
              aria-label={pack.variantB.scenariosHeading}
              data-telemetry-zone="variant_b_scenarios"
            >
              <div className="px-[20px]">
                <h2 className="text-[15.5px] font-bold leading-[1.28] tracking-[-0.015em] text-[#201E22]">
                  {pack.variantB.scenariosHeading}
                </h2>
                <p className="mt-[3px] text-[12.5px] leading-[1.4] text-[#635F6B]">
                  {pack.variantB.scenariosSubheading}
                </p>
              </div>

              <div className="no-scrollbar mt-[10px] flex snap-x snap-mandatory scroll-pl-[20px] gap-[10px] overflow-x-auto px-[20px] pb-[4px]">
                {pack.variantB.scenarios.map((sc) => {
                  const isSelected = sc.id === activeScenario?.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      data-telemetry-interactive="true"
                      data-telemetry-zone="variant_b_scenario_card"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedScenarioId(sc.id)}
                      className={`flex min-h-[132px] w-[276px] shrink-0 snap-start cursor-pointer flex-col justify-between rounded-[16px] border bg-white p-[14px] text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4] ${
                        isSelected
                          ? 'border-[#6929C4] ring-1 ring-[#6929C4]/20'
                          : 'border-[#E6E3EE] hover:border-[#CCC5DA]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="font-semibold text-[#6929C4]">
                            {sc.category} · {sc.duration}
                          </span>
                          <span
                            className={`inline-flex items-center gap-[3px] font-semibold ${
                              isSelected ? 'text-[#201E22]' : 'text-[#6A6673]'
                            }`}
                          >
                            <span>
                              {isSelected
                                ? pack.variantB.selectedCue
                                : pack.variantB.previewCue}
                            </span>
                            {!isSelected && <ArrowRight className="h-[11px] w-[11px]" />}
                          </span>
                        </div>
                        <p className="mt-[7px] text-[13.5px] font-semibold leading-[1.38] tracking-[-0.005em] text-[#201E22]">
                          &ldquo;{sc.question}&rdquo;
                        </p>
                      </div>

                      <div className="mt-[10px] border-t border-[#EFEFF4] pt-[8px] text-[11.5px] font-medium leading-[1.35] text-[#585461]">
                        {sc.outcomeSummary}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Scenario Output Snapshot */}
              {activeScenario && (
                <div
                  data-telemetry-zone="variant_b_scenario_preview"
                  className="mx-[20px] mt-[10px] divide-y divide-[#EFEFF4] rounded-[16px] border border-[#E6E3EE] bg-white px-[15px] py-[4px] select-none"
                >
                  <div className="py-[10px]">
                    <div className="text-[11px] font-semibold text-[#6929C4]">
                      {activeScenario.goalLabel}
                    </div>
                    <p className="mt-[2px] text-[12.5px] font-semibold leading-[1.4] text-[#201E22]">
                      {activeScenario.goalText}
                    </p>
                  </div>
                  <div className="py-[10px]">
                    <div className="text-[11px] font-semibold text-[#6929C4]">
                      {activeScenario.objectiveLabel}
                    </div>
                    <p className="mt-[2px] text-[12.5px] leading-[1.42] text-[#35313D]">
                      {activeScenario.objectiveText}
                    </p>
                  </div>
                  <div className="py-[10px]">
                    <div className="text-[11px] font-semibold text-[#6929C4]">
                      {activeScenario.actionLabel}
                    </div>
                    <p className="mt-[2px] text-[12.5px] leading-[1.42] text-[#35313D]">
                      {activeScenario.actionText}
                    </p>
                  </div>
                  <div className="py-[9px] text-[11px] leading-[1.4] text-[#635F6B]">
                    {activeScenario.sourceText} · {activeScenario.outputNote}
                  </div>
                </div>
              )}
            </section>

            {/* 6. Sticky Thumb-Zone Bottom CTA (<=15% mobile sticky height) */}
            <div className="sticky bottom-0 z-20 mt-auto bg-gradient-to-t from-[#F6F6F6] via-[#F6F6F6]/95 to-transparent px-[20px] pt-[14px] pb-[20px]">
              <button
                type="button"
                data-telemetry-interactive="true"
                data-telemetry-zone="primary_cta"
                onClick={handleCtaClick}
                className="saathi-cta-gradient flex h-[54px] w-full cursor-pointer items-center justify-center rounded-full text-[16.5px] font-semibold tracking-[0.005em] text-white shadow-[0_6px_18px_rgba(95,45,168,0.22)] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4] focus-visible:ring-offset-2"
              >
                {pack.ctaText}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
