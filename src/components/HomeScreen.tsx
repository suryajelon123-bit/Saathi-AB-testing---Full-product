import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  ClipboardList,
  Copy,
  CornerDownRight,
  Download,
  FileText,
  Lightbulb,
  LogOut,
  Menu,
  Mic,
  Plus,
  Search,
  Send,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  X,
} from 'lucide-react';
import { LanguageCode, LanguagePack } from '../data/saathiContent';
import { SaathiLogo, ShikshagrahaPoweredBy, StatusBar } from './Icons';
import { LanguageSelector } from './LanguageSelector';

interface HomeScreenProps {
  pack: LanguagePack;
  onSelectLanguage: (code: LanguageCode) => void;
  onBackToHero: () => void;
}

interface AttachedFile {
  name: string;
  size: number;
  mimeType: string;
  textPreview?: string;
  base64Data?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  attachmentName?: string;
  source?: string;
  chips?: string[];
  feedback?: 'up' | 'down' | null;
}

interface UserProfile {
  name: string;
  role: string;
  state: string;
}

type VoiceState = 'idle' | 'recording' | 'transcribing';

interface SavedChatItem {
  id: string;
  title: string;
  status: 'In Progress' | 'Completed';
  dateLabel: string;
  hasPlan?: boolean;
  messages: ChatMessage[];
}

const INITIAL_SAVED_CHATS: SavedChatItem[] = [
  {
    id: 'chat-attendance-aug26',
    title: 'How can I improve student attendance in Grade 4?',
    status: 'In Progress',
    dateLabel: '25 Aug, 2026',
    hasPlan: true,
    messages: [
      {
        id: 'seed-1-u',
        role: 'user',
        text: 'How can I improve student attendance in Grade 4?',
      },
      {
        id: 'seed-1-a',
        role: 'assistant',
        text: 'Improving Grade 4 attendance works best with warm family check-ins and joyful morning routines. Would you like to focus first on home visits for frequent absentees or welcoming morning assembly activities?',
        source: 'Attendance Recovery Strategies — Govt Schools',
        chips: ['Focus on family outreach', 'Build a 30-day improvement plan'],
        feedback: null,
      },
    ],
  },
  {
    id: 'chat-motivated-nov25',
    title: 'Helping students stay motivated',
    status: 'Completed',
    dateLabel: '11 Nov, 2025',
    hasPlan: true,
    messages: [
      {
        id: 'seed-2-u',
        role: 'user',
        text: 'Helping students stay motivated in upper primary classes',
      },
      {
        id: 'seed-2-a',
        role: 'assistant',
        text: '30-Day Improvement Plan: Daily Student Appreciation & Peer Buddies\n\n• Week 1: Start a 2-minute effort shoutout during morning assembly\n• Week 2: Pair hesitant learners with friendly peer buddies for group tasks\n• Week 3–4: Display every child’s weekly progress on a classroom star chart.',
        source: 'Student Engagement Toolkit',
        chips: ['Download 30-day improvement plan', 'Adapt for Grade 6'],
        feedback: 'up',
      },
    ],
  },
  {
    id: 'chat-math-mar26',
    title: 'Suggest fun and interactive classroom activities for math',
    status: 'Completed',
    dateLabel: '08 Mar, 2026',
    hasPlan: true,
    messages: [
      {
        id: 'seed-3-u',
        role: 'user',
        text: 'Suggest fun and interactive classroom activities for math',
      },
      {
        id: 'seed-3-a',
        role: 'assistant',
        text: 'Here are 3 zero-cost interactive math activities:\n\n• Pebble & Stick Bundles: Teach place value and regrouping in pairs\n• Classroom Shopkeeper Game: Practice mental addition and change calculation\n• Fraction Folding Strips: Fold scrap paper strips into halves, quarters, and eighths.',
        source: 'NIPUN Numeracy Activity Bank',
        chips: ['Try one this week', 'Turn into a 2-week improvement plan'],
        feedback: null,
      },
    ],
  },
  {
    id: 'chat-reading-oct25',
    title: 'How can I help students who struggle with reading fluency?',
    status: 'Completed',
    dateLabel: '30 Oct, 2025',
    hasPlan: true,
    messages: [
      {
        id: 'seed-4-u',
        role: 'user',
        text: 'How can I help students who struggle with reading fluency?',
      },
      {
        id: 'seed-4-a',
        role: 'assistant',
        text: 'Use 15-minute leveled Reading Circles 3 times a week:\n\n• Pair echo reading (teacher reads a line, group echoes together)\n• Keep leveled story cards accessible in a low-shelf Reading Corner\n• Track 1-minute comfortable reading growth every Friday.',
        source: 'NIPUN Bharat FLN Implementation Guide',
        chips: ['See Week 1 steps', 'Build a Reading Corner plan'],
        feedback: null,
      },
    ],
  },
  {
    id: 'chat-parents-sep25',
    title: 'How can I encourage more parents to attend PTA meetings?',
    status: 'Completed',
    dateLabel: '19 Sep, 2025',
    hasPlan: true,
    messages: [
      {
        id: 'seed-5-u',
        role: 'user',
        text: 'How can I encourage more parents to attend PTA meetings?',
      },
      {
        id: 'seed-5-a',
        role: 'assistant',
        text: 'Schedule short 30-minute PTM slots right after morning drop-off or on Saturday mornings, send student-drawn invite notes home, and begin the meeting with a 5-minute student showcase.',
        source: 'Community & Parent Partnership Playbook',
        chips: ['View parent invite template', 'Open 30-day improvement plan'],
        feedback: null,
      },
    ],
  },
  {
    id: 'chat-assembly-jun25',
    title: 'Help me plan an interesting morning assembly routine',
    status: 'Completed',
    dateLabel: '30 Jun, 2025',
    hasPlan: true,
    messages: [
      {
        id: 'seed-6-u',
        role: 'user',
        text: 'Help me plan an interesting morning assembly routine',
      },
      {
        id: 'seed-6-a',
        role: 'assistant',
        text: 'Rotating 15-Minute Morning Assembly Schedule:\n\n• Mon/Wed: Student-led word of the day & local news\n• Tue/Thu: 3-minute mental math riddle & story reading\n• Friday: Attendance stars & weekly student talent showcase.',
        source: 'Joyful School Routine Handbook',
        chips: ['Customize for Grade 1–5', 'Download schedule'],
        feedback: null,
      },
    ],
  },
];

const WAVEFORM_BAR_COUNT = 24;
const IDLE_WAVEFORM = Array.from({ length: WAVEFORM_BAR_COUNT }, (_, i) =>
  i % 3 === 0 ? 0.32 : i % 2 === 0 ? 0.22 : 0.16
);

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

export function HomeScreen({ pack, onSelectLanguage, onBackToHero }: HomeScreenProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isMultiline, setIsMultiline] = useState(false);
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  const [isSending, setIsSending] = useState(false);

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>(IDLE_WAVEFORM);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerFilter, setDrawerFilter] = useState<'all' | 'plans'>('all');
  const [showDrawerSearch, setShowDrawerSearch] = useState(false);
  const [drawerSearchQuery, setDrawerSearchQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<SavedChatItem[]>(INITIAL_SAVED_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [showNewChatLabel, setShowNewChatLabel] = useState(true);
  const [newChatCycle, setNewChatCycle] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState('Principal / HM');
  const [draftState, setDraftState] = useState('Karnataka');

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Audio recording & Speech-to-Text refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRafRef = useRef<number | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const liveSpeechTranscriptRef = useRef<string>('');
  const recordingStartMsRef = useRef<number>(0);
  const noticeTimerRef = useRef<number | null>(null);
  const isUnmountedRef = useRef<boolean>(false);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const showTransientNotice = (msg: string) => {
    setVoiceNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setVoiceNotice(null);
    }, 4500);
  };

  const cleanupRecordingResources = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (analyserRafRef.current !== null) {
      window.cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore stop errors
      }
      speechRecRef.current = null;
    }
    setWaveformBars(IDLE_WAVEFORM);
  };

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupRecordingResources();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Show "+ New chat" label for 3.2s on entry/reset, then smoothly morph to circular "+"
  useEffect(() => {
    setShowNewChatLabel(true);
    const timerId = window.setTimeout(() => {
      setShowNewChatLabel(false);
    }, 3200);
    return () => window.clearTimeout(timerId);
  }, [newChatCycle]);

  // Auto-size textarea with hysteresis so 26-36 char strings never jitter between compact and expanded
  useEffect(() => {
    const el = textareaRef.current;
    if (!el || voiceState !== 'idle') return;

    if (!inputValue) {
      el.style.height = '24px';
      if (isMultiline) setIsMultiline(false);
      return;
    }

    el.style.height = '24px';
    const nextScrollHeight = el.scrollHeight;
    const clampedHeight = Math.min(112, Math.max(24, nextScrollHeight));
    el.style.height = `${clampedHeight}px`;

    if (!isMultiline) {
      if (inputValue.includes('\n') || nextScrollHeight > 32) {
        setIsMultiline(true);
      }
    } else if (inputValue.length < 20 && !inputValue.includes('\n')) {
      setIsMultiline(false);
    }
  }, [inputValue, voiceState, isMultiline]);

  async function handleSend(textToSend?: string) {
    const clean = (textToSend ?? inputValue).trim();
    const activeAttachment = textToSend ? null : attachedFile;
    if ((!clean && !activeAttachment) || isSending || voiceState !== 'idle') return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean || `Shared ${activeAttachment?.name}`,
      attachmentName: activeAttachment?.name,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);

    const chatId = activeChatId || `chat-${Date.now()}`;
    if (!activeChatId) {
      setActiveChatId(chatId);
    }

    const formattedDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    setChatHistory((prev) => {
      const exists = prev.some((c) => c.id === chatId);
      if (exists) {
        return prev.map((c) =>
          c.id === chatId ? { ...c, messages: nextMessages, dateLabel: formattedDate } : c
        );
      }
      return [
        {
          id: chatId,
          title: userMsg.text,
          status: 'In Progress',
          dateLabel: formattedDate,
          hasPlan: true,
          messages: nextMessages,
        },
        ...prev,
      ];
    });

    if (!textToSend) {
      setInputValue('');
      setAttachedFile(null);
      setIsMultiline(false);
    }
    setIsSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          language: pack.code,
          userContext: userProfile || undefined,
          attachment: activeAttachment || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error('Chat request failed');
      }

      const data = (await res.json()) as {
        reply: string;
        chips?: string[];
        source?: string;
      };

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        source: data.source,
        chips: data.chips || [],
        feedback: null,
      };
      const updatedThread = [...nextMessages, assistantMsg];
      setMessages(updatedThread);
      setChatHistory((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, messages: updatedThread } : c))
      );
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: "I'm having a brief connection hiccup. Please try sending your question again.",
          chips: [],
          feedback: null,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function startBrowserSpeechBackup() {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: {
          results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
        }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: {
          results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
        }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) return false;

    try {
      const rec = new RecognitionCtor();
      rec.lang = SPEECH_LOCALE_MAP[pack.code] || 'en-IN';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i++) {
          const t = ev.results[i]?.[0]?.transcript || '';
          if (t.trim()) parts.push(t.trim());
        }
        liveSpeechTranscriptRef.current = parts.join(' ').trim();
      };
      rec.onerror = () => {
        // Keep silent so MediaRecorder remains primary
      };
      rec.onend = () => {
        // Handled when user taps Stop
      };
      speechRecRef.current = rec;
      rec.start();
      return true;
    } catch {
      return false;
    }
  }

  function appendTranscriptToInput(transcript: string) {
    const clean = transcript.trim();
    if (!clean) {
      showTransientNotice(pack.home.noSpeechDetected);
      return;
    }
    setInputValue((prev) => {
      const base = prev.trimEnd();
      return base ? `${base} ${clean}` : clean;
    });
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    });
  }

  async function finalizeAudioTranscription(audioBlob: Blob | null, mimeType: string) {
    if (isUnmountedRef.current) return;

    let finalTranscript = '';

    if (audioBlob && audioBlob.size > 400) {
      try {
        const audioBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Audio read error'));
          reader.readAsDataURL(audioBlob);
        });

        const res = await fetch('/api/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType,
            language: pack.code,
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as { transcript?: string };
          if (data.transcript && data.transcript.trim()) {
            finalTranscript = data.transcript.trim();
          }
        }
      } catch {
        // Fall back to live browser speech transcript below
      }
    }

    if (!finalTranscript && liveSpeechTranscriptRef.current.trim()) {
      finalTranscript = liveSpeechTranscriptRef.current.trim();
    }

    if (isUnmountedRef.current) return;
    setVoiceState('idle');
    appendTranscriptToInput(finalTranscript);
  }

  async function handleStartRecording() {
    if (voiceState !== 'idle' || isSending) return;
    setVoiceNotice(null);
    liveSpeechTranscriptRef.current = '';
    audioChunksRef.current = [];
    setRecordingSeconds(0);
    recordingStartMsRef.current = Date.now();

    const canRecordMedia =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined';

    if (canRecordMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (isUnmountedRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        mediaStreamRef.current = stream;

        const mimeCandidates = [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/mp4',
          'audio/ogg;codecs=opus',
        ];
        const chosenMime =
          mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

        const recorder = chosenMime
          ? new MediaRecorder(stream, { mimeType: chosenMime })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          const mime = recorder.mimeType || chosenMime || 'audio/webm';
          const blob =
            audioChunksRef.current.length > 0
              ? new Blob(audioChunksRef.current, { type: mime })
              : null;
          mediaRecorderRef.current = null;
          cleanupRecordingResources();
          finalizeAudioTranscription(blob, mime);
        };

        mediaRecorderRef.current = recorder;
        recorder.start(200);

        // Live AudioContext analyser for dynamic purple dotted equalizer bars
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            if (ctx.state === 'suspended') {
              ctx.resume().catch(() => {});
            }
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.72;
            source.connect(analyser);
            audioContextRef.current = ctx;

            const freqData = new Uint8Array(analyser.frequencyBinCount);
            let lastWaveMs = 0;
            const updateWave = (now: number) => {
              if (!audioContextRef.current) return;
              if (now - lastWaveMs >= 65) {
                lastWaveMs = now;
                analyser.getByteFrequencyData(freqData);
                const bars = Array.from({ length: WAVEFORM_BAR_COUNT }, (_, i) => {
                  const bin = freqData[i % Math.max(1, freqData.length - 4)] || 0;
                  const normalized = bin / 255;
                  const shimmer = 0.14 + 0.1 * Math.abs(Math.sin(now * 0.008 + i * 0.65));
                  return Math.min(1, Math.max(shimmer, normalized * 1.15));
                });
                setWaveformBars(bars);
              }
              analyserRafRef.current = window.requestAnimationFrame(updateWave);
            };
            analyserRafRef.current = window.requestAnimationFrame(updateWave);
          }
        } catch {
          // Animated fallback below handles waveform when AudioContext isn't allowed
        }

        // Parallel Web Speech backup for instant fallback if API key is missing
        startBrowserSpeechBackup();

        setVoiceState('recording');
        recordTimerRef.current = window.setInterval(() => {
          setRecordingSeconds(Math.floor((Date.now() - recordingStartMsRef.current) / 1000));
        }, 250);
        return;
      } catch (err) {
        const name = (err as { name?: string })?.name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          showTransientNotice(pack.home.micDeniedError);
          return;
        }
        // Try SpeechRecognition-only fallback if MediaDevices failed for another reason
      }
    }

    // SpeechRecognition-only fallback if MediaRecorder unavailable
    const started = startBrowserSpeechBackup();
    if (!started) {
      showTransientNotice(pack.home.micDeniedError);
      return;
    }

    setVoiceState('recording');
    recordTimerRef.current = window.setInterval(() => {
      const secs = Math.floor((Date.now() - recordingStartMsRef.current) / 1000);
      setRecordingSeconds(secs);
      const t = Date.now() * 0.007;
      setWaveformBars(
        Array.from({ length: WAVEFORM_BAR_COUNT }, (_, i) =>
          Math.min(1, 0.22 + 0.52 * Math.abs(Math.sin(t + i * 0.6)))
        )
      );
    }, 150);
  }

  function handleStopRecording() {
    if (voiceState !== 'recording') return;
    setVoiceState('transcribing');

    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (analyserRafRef.current !== null) {
      window.cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    setWaveformBars(IDLE_WAVEFORM);

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
        return;
      } catch {
        // Fall through to browser speech finalization
      }
    }

    cleanupRecordingResources();
    window.setTimeout(() => {
      finalizeAudioTranscription(null, 'audio/webm');
    }, 350);
  }

  function handleNewChat() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
      mediaRecorderRef.current = null;
    }
    cleanupRecordingResources();
    setVoiceState('idle');
    setVoiceNotice(null);
    setMessages([]);
    setActiveChatId(null);
    setInputValue('');
    setAttachedFile(null);
    setIsMultiline(false);
    setMenuOpen(false);
    setDrawerFilter('all');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setNewChatCycle((c) => c + 1);
  }

  function handleSelectSavedChat(item: SavedChatItem) {
    setActiveChatId(item.id);
    setMessages(item.messages);
    setMenuOpen(false);
    setVoiceNotice(null);
  }

  function formatTimer(secs: number) {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }

  function handleSpeakMessage(msg: ChatMessage) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msg.text);
    utter.lang = SPEECH_LOCALE_MAP[pack.code] || 'en-IN';
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  }

  function handleCopyMessage(msg: ChatMessage) {
    navigator.clipboard?.writeText(msg.text).catch(() => {});
    setCopiedId(msg.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === msg.id ? null : cur));
    }, 1500);
  }

  function handleDownloadMessage(msg: ChatMessage) {
    try {
      const content = msg.source ? `${msg.text}\n\nSource: ${msg.source}` : msg.text;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'saathi-improvement-plan.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadedId(msg.id);
      window.setTimeout(() => {
        setDownloadedId((cur) => (cur === msg.id ? null : cur));
      }, 1500);
    } catch {
      // ignore download errors
    }
  }

  function handleSaveLogin(e: React.FormEvent) {
    e.preventDefault();
    setUserProfile({
      name: draftName.trim() || 'Educator',
      role: draftRole,
      state: draftState,
    });
    setLoginOpen(false);
  }

  const canSend =
    (inputValue.trim().length > 0 || attachedFile !== null) &&
    !isSending &&
    voiceState === 'idle';
  const isExpandedBox = Boolean(attachedFile) || isMultiline;
  const lastMsg = messages[messages.length - 1];
  const activeQuickChips =
    lastMsg && lastMsg.role === 'assistant' && Array.isArray(lastMsg.chips)
      ? lastMsg.chips
      : [];

  return (
    <div
      className={`relative flex h-full min-h-full w-full flex-col overflow-hidden text-[#201E22] ${
        messages.length > 0 ? 'bg-[#FAFAFA]' : 'bg-[#F6F6F6]'
      }`}
    >
      {/* Mobile Status Bar + Top Navigation Header */}
      <div className="shrink-0 border-b border-[#ECECEF] bg-[#FAFAFC]">
        <StatusBar />

        <header className="flex items-center justify-between px-[18px] pt-[6px] pb-[10px]">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E5EA] bg-white text-[#201E22] transition-colors hover:bg-[#FAFAFC] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4]"
          >
            <Menu className="h-[19px] w-[19px]" strokeWidth={1.9} />
          </button>

          <div className="flex items-center gap-[8px]">
            <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
              <LanguageSelector
                currentLanguage={pack}
                onSelectLanguage={(code) => onSelectLanguage(code)}
              />
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              aria-label={pack.home.newChatLabel}
              title={pack.home.newChatLabel}
              className={`inline-flex h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#9668EE] bg-[#F4EEFE] text-[#201E22] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#ECE2FC] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4] ${
                showNewChatLabel ? 'gap-[6px] px-[14px]' : 'w-[40px] gap-0 px-0'
              }`}
            >
              <Plus className="h-[17px] w-[17px] shrink-0 text-[#201E22]" strokeWidth={2.1} />
              <span
                className={`overflow-hidden text-[13.5px] font-medium whitespace-nowrap transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showNewChatLabel
                    ? 'max-w-[120px] translate-x-0 opacity-100'
                    : 'pointer-events-none max-w-0 -translate-x-1 opacity-0'
                }`}
              >
                {pack.home.newChatLabel}
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Main Stage: Empty State Greeting OR Active Conversation */}
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-[24px] pb-[20px]">
          <SaathiLogo brandName={pack.brandName} />
          <h1
            style={{ textWrap: 'balance' }}
            className="mt-[10px] text-center text-[19px] font-bold leading-[1.3] tracking-[-0.015em] text-[#201E22]"
          >
            {pack.home.greeting}
          </h1>
        </div>
      ) : (
        <div className="no-scrollbar flex-1 space-y-[18px] overflow-y-auto px-[18px] pt-[18px] pb-[14px]">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-[5px]">
                  {msg.attachmentName && (
                    <div className="inline-flex max-w-[220px] items-center gap-[6px] rounded-full border border-[#E5E4EC] bg-white py-[4px] pr-[10px] pl-[6px]">
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#EF4444] text-white">
                        <FileText className="h-[10px] w-[10px]" />
                      </span>
                      <span className="truncate text-[11.5px] font-medium text-[#201E22]">
                        {msg.attachmentName}
                      </span>
                    </div>
                  )}
                  <div className="max-w-[84%] rounded-[18px] rounded-tr-[4px] bg-[#EFEFF1] px-[16px] py-[11px] text-[14px] font-medium leading-[1.45] text-[#201E22]">
                    {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex flex-col items-start">
                <div className="w-full pr-[4px]">
                  <div className="whitespace-pre-line text-[14.5px] leading-[1.58] text-[#201E22]">
                    {msg.text}
                  </div>

                  {/* Clean 5-Icon Action Bar matching Home screen 416.png: Copy, Up, Down, Download, Speak */}
                  <div className="mt-[12px] flex items-center gap-[8px] text-[#524E5B]">
                    <button
                      type="button"
                      onClick={() => handleCopyMessage(msg)}
                      aria-label="Copy response"
                      className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#EFEFF3] hover:text-[#201E22]"
                    >
                      {copiedId === msg.id ? (
                        <Check className="h-[16px] w-[16px] text-[#6929C4]" />
                      ) : (
                        <Copy className="h-[16px] w-[16px]" strokeWidth={1.75} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMessages((prev) =>
                          prev.map((m) =>
                            m.id === msg.id
                              ? { ...m, feedback: m.feedback === 'up' ? null : 'up' }
                              : m
                          )
                        )
                      }
                      aria-label="Helpful"
                      className={`inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#EFEFF3] ${
                        msg.feedback === 'up' ? 'text-[#6929C4]' : 'hover:text-[#201E22]'
                      }`}
                    >
                      <ThumbsUp className="h-[16px] w-[16px]" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMessages((prev) =>
                          prev.map((m) =>
                            m.id === msg.id
                              ? { ...m, feedback: m.feedback === 'down' ? null : 'down' }
                              : m
                          )
                        )
                      }
                      aria-label="Not helpful"
                      className={`inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#EFEFF3] ${
                        msg.feedback === 'down' ? 'text-[#C40635]' : 'hover:text-[#201E22]'
                      }`}
                    >
                      <ThumbsDown className="h-[16px] w-[16px]" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadMessage(msg)}
                      aria-label="Download response"
                      className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#EFEFF3] hover:text-[#201E22]"
                    >
                      {downloadedId === msg.id ? (
                        <Check className="h-[16px] w-[16px] text-[#6929C4]" />
                      ) : (
                        <Download className="h-[16px] w-[16px]" strokeWidth={1.75} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSpeakMessage(msg)}
                      aria-label="Read aloud"
                      className={`inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#EFEFF3] ${
                        speakingId === msg.id ? 'text-[#6929C4]' : 'hover:text-[#201E22]'
                      }`}
                    >
                      <Volume2 className="h-[16px] w-[16px]" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-start">
              <div className="text-[14px] text-[#66626E]">Thinking...</div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>
      )}

      {/* Bottom Controls Dock */}
      <div
        className={`shrink-0 pt-[4px] ${
          messages.length > 0 ? 'bg-[#FAFAFA]' : 'bg-[#F6F6F6]'
        }`}
      >
        {/* Quick Start Suggestions (Visible on initial Home Screen matching screenshot) */}
        {messages.length === 0 && (
          <section aria-label={pack.home.suggestionsHeading}>
            <div className="flex items-center gap-[6px] px-[18px] text-[13.5px] font-bold text-[#201E22]">
              <Lightbulb className="h-[16px] w-[16px] shrink-0 text-[#F59E0B]" />
              <span>{pack.home.suggestionsHeading}</span>
            </div>

            <div className="no-scrollbar mt-[10px] overflow-x-auto px-[18px] pb-[4px]">
              <div className="grid w-max grid-flow-col grid-rows-2 gap-[10px]">
                {pack.home.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSend(suggestion)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-[8px] rounded-full border border-[#E6E5EB] bg-white px-[15px] py-[9px] text-[13px] font-medium whitespace-nowrap text-[#201E22] transition-colors hover:border-[#6929C4]/45 hover:bg-[#FAF8FF] active:scale-[0.985]"
                  >
                    <CornerDownRight className="h-[14px] w-[14px] shrink-0 text-[#35323A]" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Bottom-Anchored Quick Reply Chips (Active Conversation matching Home screen 416.png) */}
        {messages.length > 0 &&
          !isSending &&
          voiceState === 'idle' &&
          activeQuickChips.length > 0 && (
            <div
              aria-label="Quick replies"
              className="flex flex-wrap gap-[8px] px-[16px] pb-[2px]"
            >
              {activeQuickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="min-h-[38px] cursor-pointer rounded-full border border-[#E4E3E9] bg-white px-[15px] py-[8px] text-[13px] font-medium text-[#201E22] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-[#6929C4]/50 hover:bg-[#FAF8FF] active:scale-[0.985]"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

        {/* Voice / Mic Inline Notice */}
        {voiceNotice && (
          <div className="mx-[16px] mt-[8px] flex items-center justify-between gap-[8px] rounded-[12px] border border-[#E5DEF5] bg-[#F7F4FE] px-[12px] py-[7px] text-[12px] text-[#4A2294]">
            <span>{voiceNotice}</span>
            <button
              type="button"
              onClick={() => setVoiceNotice(null)}
              aria-label="Dismiss notice"
              className="shrink-0 cursor-pointer rounded-full p-[2px] hover:bg-[#EAE2FB]"
            >
              <X className="h-[13px] w-[13px]" />
            </button>
          </div>
        )}

        {/* Adaptive 5-State Text & Voice Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="px-[16px] pt-[12px]"
        >
          <div
            className={`bg-gradient-to-r from-[#8758E8] via-[#6D35D8] to-[#9872EF] p-[1.5px] shadow-[0_4px_16px_rgba(105,41,196,0.10)] transition-all duration-150 ${
              voiceState === 'idle' && isExpandedBox ? 'rounded-[24px]' : 'rounded-[28px]'
            }`}
          >
            {voiceState === 'recording' ? (
              /* Variant 2: Active Speech Recording State */
              <div className="flex min-h-[50px] items-center justify-between gap-[10px] rounded-[26.5px] bg-white py-[5px] pr-[6px] pl-[18px]">
                <span className="shrink-0 text-[13.5px] font-normal text-[#201E22]">
                  {pack.home.speakNow}
                </span>

                {/* Animated Purple Dotted Equalizer Waveform */}
                <div
                  aria-hidden="true"
                  className="flex h-[22px] min-w-0 flex-1 items-center justify-center gap-[2.5px] overflow-hidden"
                >
                  {waveformBars.map((level, idx) => (
                    <span
                      key={idx}
                      style={{ height: `${Math.round(4 + level * 15)}px` }}
                      className="w-[2px] shrink-0 rounded-full bg-[#6929C4] transition-[height] duration-75"
                    />
                  ))}
                </div>

                {/* Live Elapsed Recording Timer */}
                <div className="shrink-0 text-[13px] tabular-nums whitespace-nowrap">
                  <span className="font-semibold text-[#201E22]">
                    {formatTimer(recordingSeconds)}
                  </span>{' '}
                  <span className="text-[#8E8A99]">{pack.home.secUnit}</span>
                </div>

                {/* Stop Recording Button (Pale blush circle + solid red square) */}
                <button
                  type="button"
                  onClick={handleStopRecording}
                  aria-label="Stop recording"
                  className="flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FCEAEA] transition-transform hover:bg-[#FADADA] active:scale-95"
                >
                  <span className="h-[13px] w-[13px] rounded-[3px] bg-[#DC2626]" />
                </button>
              </div>
            ) : voiceState === 'transcribing' ? (
              /* Variant 3: Converting Voice to Text State */
              <div className="flex min-h-[50px] items-center gap-[12px] rounded-[26.5px] bg-white px-[16px] py-[5px]">
                <span
                  aria-hidden="true"
                  className="h-[24px] w-[24px] shrink-0 animate-spin rounded-full border-[2.5px] border-[#E8DFFD] border-t-[#6929C4]"
                />
                <span className="text-[13.5px] font-normal text-[#201E22]">
                  {pack.home.convertingVoice}
                </span>
              </div>
            ) : (
              /* Variants 1, 4, and 5: Single-line / Attachment Chip / Multiline Composer */
              <div
                className={`grid bg-white transition-all duration-150 ${
                  isExpandedBox
                    ? 'grid-cols-[1fr_auto] items-center gap-y-[10px] rounded-[22.5px] px-[14px] pt-[12px] pb-[9px]'
                    : 'min-h-[50px] grid-cols-[1fr_auto] items-center gap-x-[8px] rounded-[26.5px] py-[5px] pr-[6px] pl-[18px]'
                }`}
              >
                {/* Variant 4: Attached File Pill */}
                {attachedFile && (
                  <div className="col-span-2 row-start-1 flex items-center">
                    <div className="inline-flex max-w-[225px] items-center gap-[8px] rounded-full border border-[#E5E4EC] bg-white py-[5px] pr-[9px] pl-[6px] shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#EF4444] text-white">
                        <FileText className="h-[12px] w-[12px]" />
                      </span>
                      <span className="truncate text-[12.5px] font-medium text-[#201E22]">
                        {attachedFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAttachedFile(null)}
                        aria-label={`Remove ${attachedFile.name}`}
                        className="flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[#35323A] hover:bg-[#E7E5F0]"
                      >
                        <X className="h-[13px] w-[13px]" strokeWidth={2.2} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Auto-growing Textarea (stays mounted across Variants 1, 4, and 5) */}
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={pack.home.inputPlaceholder}
                  aria-label={pack.home.inputPlaceholder}
                  className={`no-scrollbar w-full resize-none bg-transparent text-[14px] leading-[1.45] text-[#201E22] placeholder:text-[#76737D] focus:outline-none ${
                    isExpandedBox
                      ? 'col-span-2 row-start-2 px-[2px]'
                      : 'col-start-1 row-start-1 min-w-0 py-[2px]'
                  }`}
                />

                {/* Right Actions: Mic Button + Send Button */}
                <div
                  className={`flex items-center gap-[6px] ${
                    isExpandedBox ? 'col-start-2 row-start-3 justify-self-end' : 'col-start-2 row-start-1'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    aria-label="Start voice input"
                    className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6E5EB] bg-white text-[#201E22] transition-colors hover:bg-[#F7F6FA] active:scale-95"
                  >
                    <Mic className="h-[17px] w-[17px]" strokeWidth={1.9} />
                  </button>

                  <button
                    type="submit"
                    disabled={!canSend}
                    aria-label="Send message"
                    className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full text-white transition-all ${
                      canSend
                        ? 'cursor-pointer bg-gradient-to-br from-[#7E3AF2] to-[#5B21B6] shadow-xs hover:brightness-105 active:scale-95'
                        : 'cursor-default bg-[#DCD7EE]'
                    }`}
                  >
                    <Send className="h-[16px] w-[16px]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Bottom Disclaimer */}
        <div className="pt-[9px] pb-[14px] text-center text-[11.5px] font-normal text-[#737373]">
          {pack.home.disclaimer}
        </div>
      </div>

      {/* Slide-Over Side Navigation Drawer */}
      {menuOpen && (
        <div className="absolute inset-0 z-40 flex bg-black/35 backdrop-blur-[1px]">
          <aside className="flex h-full w-[316px] max-w-[84%] flex-col bg-white shadow-2xl">
            {/* Drawer Header: Saathi + Powered by Shikshagraha + Close Button */}
            <div className="flex shrink-0 items-start justify-between border-b border-[#EFEFF4] px-[20px] pt-[18px] pb-[14px]">
              <div>
                <SaathiLogo compact brandName={pack.brandName} />
                <ShikshagrahaPoweredBy />
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E6E5EB] bg-white text-[#35323A] transition-colors hover:bg-[#F5F4F8] active:scale-95"
              >
                <X className="h-[16px] w-[16px]" strokeWidth={1.9} />
              </button>
            </div>

            {/* Primary Nav Links */}
            <nav aria-label="Chat navigation" className="shrink-0 px-[16px] pt-[12px] pb-[6px]">
              <button
                type="button"
                onClick={handleNewChat}
                className="flex min-h-[42px] w-full cursor-pointer items-center gap-[12px] rounded-[10px] px-[8px] text-left text-[14.5px] font-medium text-[#201E22] transition-colors hover:bg-[#F6F5FA]"
              >
                <Plus className="h-[18px] w-[18px] shrink-0 text-[#201E22]" strokeWidth={1.9} />
                <span>{pack.home.newChatLabel}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setDrawerFilter((prev) => (prev === 'plans' ? 'all' : 'plans'))
                }
                className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-[10px] px-[8px] text-left text-[14.5px] font-medium transition-colors ${
                  drawerFilter === 'plans'
                    ? 'bg-[#F4EEFE] text-[#4C1D95]'
                    : 'text-[#201E22] hover:bg-[#F6F5FA]'
                }`}
              >
                <span className="flex items-center gap-[12px]">
                  <ClipboardList
                    className={`h-[18px] w-[18px] shrink-0 ${
                      drawerFilter === 'plans' ? 'text-[#6929C4]' : 'text-[#201E22]'
                    }`}
                    strokeWidth={1.85}
                  />
                  <span>My Plans</span>
                </span>
                {drawerFilter === 'plans' && (
                  <span className="rounded-full bg-white px-[8px] py-[2px] text-[10.5px] font-semibold text-[#6929C4]">
                    Active
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDrawerSearch((prev) => {
                    if (prev) setDrawerSearchQuery('');
                    return !prev;
                  });
                }}
                className={`flex min-h-[42px] w-full cursor-pointer items-center gap-[12px] rounded-[10px] px-[8px] text-left text-[14.5px] font-medium transition-colors ${
                  showDrawerSearch
                    ? 'bg-[#F6F5FA] text-[#6929C4]'
                    : 'text-[#201E22] hover:bg-[#F6F5FA]'
                }`}
              >
                <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
                <span>Search chats</span>
              </button>

              {showDrawerSearch && (
                <div className="mt-[6px] px-[4px]">
                  <div className="flex items-center gap-[6px] rounded-full border border-[#DCD8E8] bg-[#FAF9FD] px-[12px] py-[6px]">
                    <Search className="h-[14px] w-[14px] shrink-0 text-[#7A7684]" />
                    <input
                      type="text"
                      value={drawerSearchQuery}
                      onChange={(e) => setDrawerSearchQuery(e.target.value)}
                      placeholder="Filter chats by keyword..."
                      autoFocus
                      className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#201E22] placeholder:text-[#8E8A99] focus:outline-none"
                    />
                    {drawerSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setDrawerSearchQuery('')}
                        aria-label="Clear search"
                        className="cursor-pointer text-[#7A7684] hover:text-[#201E22]"
                      >
                        <X className="h-[13px] w-[13px]" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </nav>

            {/* MY CHATS History List */}
            <div className="no-scrollbar mt-[8px] flex-1 overflow-y-auto px-[20px]">
              <div className="mb-[6px] flex items-center justify-between">
                <span className="text-[12px] font-semibold tracking-[0.04em] text-[#8E8A99] uppercase">
                  {drawerFilter === 'plans' ? 'MY PLANS' : 'MY CHATS'}
                </span>
                {drawerFilter === 'plans' && (
                  <button
                    type="button"
                    onClick={() => setDrawerFilter('all')}
                    className="cursor-pointer text-[11px] font-medium text-[#6929C4] hover:underline"
                  >
                    Show all
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#EFEFF4]">
                {chatHistory
                  .filter((item) => {
                    if (drawerFilter === 'plans' && !item.hasPlan) return false;
                    if (
                      drawerSearchQuery.trim() &&
                      !item.title.toLowerCase().includes(drawerSearchQuery.trim().toLowerCase())
                    ) {
                      return false;
                    }
                    return true;
                  })
                  .map((item) => {
                    const isSelected = activeChatId === item.id;
                    const isInProgress = item.status === 'In Progress';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSavedChat(item)}
                        className={`-mx-[8px] flex w-[calc(100%+16px)] cursor-pointer items-center justify-between gap-[10px] rounded-[8px] px-[8px] py-[13px] text-left transition-colors hover:bg-[#FAF9FD] ${
                          isSelected ? 'bg-[#F8F5FE]' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13.5px] font-normal text-[#201E22]">
                            {item.title}
                          </div>
                          <div className="mt-[6px] flex items-center justify-between gap-[8px]">
                            <span
                              className={`inline-flex items-center gap-[5px] rounded-full px-[8px] py-[2px] text-[11px] font-medium ${
                                isInProgress
                                  ? 'bg-[#EEF1FD] text-[#3B5BDB]'
                                  : 'bg-[#EBF8F1] text-[#1D8F55]'
                              }`}
                            >
                              <span
                                className={`h-[6px] w-[6px] rounded-full ${
                                  isInProgress ? 'bg-[#4C6EF5]' : 'bg-[#28A766]'
                                }`}
                              />
                              <span>{item.status}</span>
                            </span>
                            <span className="shrink-0 text-[11.5px] text-[#7A7684]">
                              {item.dateLabel}
                            </span>
                          </div>
                        </div>

                        <ChevronRight
                          className="h-[16px] w-[16px] shrink-0 text-[#201E22]"
                          strokeWidth={1.9}
                        />
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Bottom Links: Terms & Conditions + Profile / Logout Footer */}
            <div className="shrink-0 bg-white">
              <div className="px-[20px] pt-[10px] pb-[14px]">
                <button
                  type="button"
                  onClick={() => setTermsOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-[8px] text-left text-[13px] font-semibold text-[#6929C4] underline decoration-dotted underline-offset-4 hover:text-[#4C1D95]"
                >
                  <FileText className="h-[16px] w-[16px] shrink-0 text-[#6929C4]" strokeWidth={1.9} />
                  <span>Terms and Conditions</span>
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-[#EFEFF4] px-[20px] py-[14px]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setLoginOpen(true);
                  }}
                  className="flex min-w-0 cursor-pointer items-center gap-[10px] text-left hover:opacity-85"
                >
                  <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#1C1B1F] text-[13px] font-semibold text-white">
                    {(userProfile?.name?.[0] || 'Y').toUpperCase()}
                  </span>
                  <span className="truncate text-[14.5px] font-semibold text-[#201E22]">
                    {userProfile ? userProfile.name : 'You'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setUserProfile(null);
                    onBackToHero();
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-[6px] rounded-[8px] px-[6px] py-[4px] text-[13.5px] font-medium text-[#7C716C] transition-colors hover:bg-[#F6F5F8] hover:text-[#201E22]"
                >
                  <LogOut className="h-[16px] w-[16px]" strokeWidth={1.85} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </aside>
          <div className="flex-1" onClick={() => setMenuOpen(false)} />
        </div>
      )}

      {/* Terms and Conditions Modal */}
      {termsOpen && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-[18px]">
          <div className="w-full rounded-t-[24px] bg-white p-[20px] shadow-2xl sm:rounded-[22px]">
            <div className="flex items-center justify-between border-b border-[#EFEFF4] pb-[12px]">
              <h2 className="text-[16px] font-bold text-[#201E22]">
                Terms and Conditions
              </h2>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                aria-label="Close terms"
                className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full hover:bg-[#F4F3F8]"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            <div className="mt-[12px] space-y-[8px] text-[12.5px] leading-[1.55] text-[#585461]">
              <p>
                Saathi is an AI-assisted school companion powered by Shikshagraha to help teachers,
                Headmasters, and education officials brainstorm ideas and draft 30-day school
                improvement plans.
              </p>
              <p>
                Please avoid entering sensitive student personal details (such as phone numbers,
                Aadhaar numbers, or home addresses). Always review AI suggestions against your state
                or school guidelines before sharing with staff or families.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTermsOpen(false)}
              className="saathi-cta-gradient mt-[16px] flex h-[44px] w-full cursor-pointer items-center justify-center rounded-full text-[14px] font-semibold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Login / Educator Context Sheet */}
      {loginOpen && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full rounded-t-[24px] bg-white p-[20px] shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-[#201E22]">
                Save chats &amp; tailor your plans
              </h2>
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                aria-label="Close login modal"
                className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full hover:bg-[#F4F3F8]"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            <p className="mt-[4px] text-[12.5px] text-[#585461]">
              Share your role and state so Saathi adapts every improvement plan to your school.
            </p>

            <form onSubmit={handleSaveLogin} className="mt-[14px] space-y-[12px]">
              <div>
                <label className="block text-[12px] font-semibold text-[#35323A]">
                  Your name
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g. Sunita Devi"
                  className="mt-[4px] h-[42px] w-full rounded-[12px] border border-[#E2DFE9] px-[12px] text-[13.5px] focus:border-[#6929C4] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-[10px]">
                <div>
                  <label className="block text-[12px] font-semibold text-[#35323A]">
                    Role
                  </label>
                  <select
                    value={draftRole}
                    onChange={(e) => setDraftRole(e.target.value)}
                    className="mt-[4px] h-[42px] w-full rounded-[12px] border border-[#E2DFE9] bg-white px-[10px] text-[13px] focus:border-[#6929C4] focus:outline-none"
                  >
                    <option>Principal / HM</option>
                    <option>Teacher</option>
                    <option>CRP / BEO</option>
                    <option>Program Designer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#35323A]">
                    State
                  </label>
                  <input
                    type="text"
                    value={draftState}
                    onChange={(e) => setDraftState(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="mt-[4px] h-[42px] w-full rounded-[12px] border border-[#E2DFE9] px-[12px] text-[13.5px] focus:border-[#6929C4] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="saathi-cta-gradient mt-[4px] flex h-[46px] w-full cursor-pointer items-center justify-center rounded-full text-[14.5px] font-semibold text-white"
              >
                Continue to Saathi
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
