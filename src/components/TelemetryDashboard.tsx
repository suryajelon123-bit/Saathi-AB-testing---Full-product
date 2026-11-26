import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Flame,
  FolderPlus,
  Languages,
  Link2,
  Mic,
  MousePointerClick,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { LANGUAGE_LIST } from '../data/saathiContent';
import { VariantType } from '../lib/telemetry';

export interface InstanceSummary {
  id: string;
  name: string;
  experimentMode: 'ab' | 'a' | 'b';
  defaultLanguage: string;
  createdAt: string;
  voiceScript?: string;
  hasCustomAudio: boolean;
  audioFileName?: string;
  stats: {
    uniqueUsers: number;
    totalSessions: number;
    totalEvents: number;
    sessionsA: number;
    sessionsB: number;
    ctrA: number;
    ctrB: number;
  };
}

interface VariantMetrics {
  uniqueUsers: number;
  activeUsersNow: number;
  totalSessions: number;
  ctaClicks: number;
  ctrPct: number;
  userCtrPct: number;
  medianTimeToCtaSec: number;
  avgDwellSec: number;
  deadClickSessionPct: number;
  totalDeadClicks: number;
  totalRageClicks: number;
  carouselScrollRatePct: number;
  avgCardsViewed: number;
  voicePlayRatePct: number;
  voiceCompletionPct: number;
  avgAudioProgressPct: number;
  langSwitchRatePct: number;
}

interface HeatmapPoint {
  id: string;
  variant: VariantType;
  xPct: number;
  yPct: number;
  kind: 'cta' | 'dead' | 'rage' | 'language' | 'voice';
  zone: string;
  language: string;
  timestamp: string;
}

interface ZoneBreakdownItem {
  zone: string;
  label: string;
  variantScope: 'both' | 'A' | 'B';
  interactive: boolean;
  taps: number;
  sharePct: number;
  rageClicks: number;
  recommendation: string;
}

interface SessionJourney {
  sessionId: string;
  visitorId: string;
  variant: VariantType;
  initialLang: string;
  finalLang: string;
  deviceType: 'mobile' | 'desktop';
  didCta: boolean;
  dwellSec: number;
  deadClicks: number;
  rageClicks: number;
  maxCardsReached: number;
  maxAudioPct: number;
  startedAt: string;
  lastActiveAt: string;
  eventCount: number;
  timeline: Array<{
    id: string;
    type: string;
    targetZone: string;
    language: string;
    xPct?: number;
    yPct?: number;
    timestamp: string;
    meta?: string;
  }>;
}

interface DashboardPayload {
  generatedAt: string;
  instance: {
    id: string;
    name: string;
    experimentMode: 'ab' | 'a' | 'b';
    defaultLanguage: string;
    createdAt: string;
    hasCustomAudio: boolean;
    audioFileName?: string;
    voiceScript?: string;
  };
  kpis: VariantMetrics;
  variantA: VariantMetrics;
  variantB: VariantMetrics;
  abComparison: {
    winner: 'A' | 'B' | 'tie';
    relativeLiftPct: number;
    confidencePct: number;
    isSignificant: boolean;
    statusText: string;
  };
  heatmapPointsA: HeatmapPoint[];
  heatmapPointsB: HeatmapPoint[];
  activeHeatmapPoints: HeatmapPoint[];
  zoneBreakdown: ZoneBreakdownItem[];
  carouselFunnel: Array<{ cardNum: number; label: string; sessions: number; pct: number }>;
  voiceFunnel: Array<{ label: string; sessions: number; pct: number }>;
  languageBreakdown: Array<{
    code: string;
    label: string;
    uniqueUsers: number;
    sessions: number;
    sharePct: number;
    ctaClicks: number;
    ctrPct: number;
    deadClickPct: number;
  }>;
  sessionJourneys: SessionJourney[];
  recentEvents: Array<{
    id: string;
    variant: VariantType;
    visitorId: string;
    sessionId: string;
    timestamp: string;
    type: string;
    language: string;
    targetZone: string;
    xPct?: number;
    yPct?: number;
    isRageClick?: boolean;
    scrollPct?: number;
    cardsReached?: number;
    audioPct?: number;
    dwellMs?: number;
    meta?: string;
  }>;
}

type HeatmapLayer = 'all' | 'dead' | 'interactive';

interface TelemetryDashboardProps {
  selectedInstanceId: string;
  onSelectInstance: (id: string) => void;
  onPreviewVariant: (variant: VariantType) => void;
  onInstancesUpdated: () => void;
}

function VariantHeatmapCard({
  variant,
  points,
  layer,
}: {
  variant: VariantType;
  points: HeatmapPoint[];
  layer: HeatmapLayer;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<HeatmapPoint | null>(null);

  const visiblePoints = useMemo(() => {
    if (layer === 'dead') {
      return points.filter((p) => p.kind === 'dead' || p.kind === 'rage');
    }
    if (layer === 'interactive') {
      return points.filter(
        (p) => p.kind === 'cta' || p.kind === 'language' || p.kind === 'voice'
      );
    }
    return points;
  }, [points, layer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 260;
    const height = 578;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    if (visiblePoints.length === 0) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    const radius = 26;
    const baseAlpha = Math.max(0.22, Math.min(0.55, 3.2 / Math.sqrt(visiblePoints.length)));

    for (const pt of visiblePoints) {
      const cx = (pt.xPct / 100) * width;
      const cy = (pt.yPct / 100) * height;
      const weight = pt.kind === 'rage' ? 1.45 : 1.0;
      const grad = octx.createRadialGradient(cx, cy, 1, cx, cy, radius);
      grad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(0.9, baseAlpha * weight)})`);
      grad.addColorStop(0.5, `rgba(0, 0, 0, ${Math.min(0.48, baseAlpha * 0.5 * weight)})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(cx, cy, radius, 0, Math.PI * 2);
      octx.fill();
    }

    const imgData = octx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha < 6) {
        data[i + 3] = 0;
        continue;
      }
      const t = Math.min(1, alpha / 205);
      let r = 0;
      let g = 0;
      let b = 0;

      if (t < 0.25) {
        const k = t / 0.25;
        r = 37;
        g = Math.round(99 + k * 120);
        b = 235;
      } else if (t < 0.5) {
        const k = (t - 0.25) / 0.25;
        r = Math.round(37 - k * 15);
        g = Math.round(219 - k * 22);
        b = Math.round(235 - k * 141);
      } else if (t < 0.78) {
        const k = (t - 0.5) / 0.28;
        r = Math.round(22 + k * 226);
        g = Math.round(197 - k * 38);
        b = Math.round(94 - k * 82);
      } else {
        const k = (t - 0.78) / 0.22;
        r = Math.round(248 - k * 16);
        g = Math.round(159 - k * 125);
        b = Math.round(12 + k * 32);
      }

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = Math.round(Math.min(210, 48 + t * 162));
    }

    ctx.putImageData(imgData, 0, 0);
  }, [visiblePoints]);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-2.5 flex w-[260px] items-center justify-between text-xs">
        <span className="font-bold text-slate-900">
          Variant {variant} {variant === 'A' ? '(Cards + Carousel)' : '(Voice + PRD Cards)'}
        </span>
        <span className="font-telemetry-mono text-slate-500">{visiblePoints.length} taps</span>
      </div>

      <div className="relative h-[578px] w-[260px] overflow-hidden rounded-[24px] border border-[#D4D6DE] bg-[#F6F6F6] shadow-[0_6px_22px_rgba(15,23,42,0.07)] select-none">
        {/* Scaled Hero Miniature */}
        <div className="pointer-events-none flex h-full w-full flex-col text-[#201E22]">
          <div className="flex h-[28px] items-center justify-between px-[16px] text-[9.5px] font-semibold">
            <span>9:41</span>
            <span className="font-telemetry-mono text-[8.5px] text-neutral-500">5G</span>
          </div>

          <div className="flex items-center justify-between border-b border-[#EFEFEF] px-[12px] pt-[12px] pb-[6px]">
            <span className="saathi-wordmark text-[18px] font-bold leading-none">Saathi ✦</span>
            <span className="rounded-full border border-[#E6E6EA] bg-white px-[9px] py-[4px] text-[9px] font-medium">
              English ⌄
            </span>
          </div>

          {variant === 'A' ? (
            <>
              <div className="px-[12px] pt-[17px]">
                <div className="text-[11.5px] font-bold text-[#201E22]">
                  Your Everyday School Companion
                </div>
                <div className="mt-[5px] text-[9px] leading-[1.4] text-[#737373]">
                  I&apos;m here to help you with your everyday teaching challenges.
                </div>
                <div className="saathi-trusted-pill mt-[12px] inline-flex items-center rounded-full px-[8px] py-[3px] text-[8px] font-semibold">
                  ✓ Trusted by 2,000+ teachers &amp; HM&apos;s
                </div>
              </div>

              <div className="mx-[12px] mt-[13px] divide-y divide-[#EEEEEE] overflow-hidden rounded-[10px] border border-[#EEEEEE] bg-white">
                <div className="px-[10px] py-[9px]">
                  <span className="inline-block rounded-full bg-[#F4EFFE] px-[6px] py-[1.5px] text-[7.5px] font-bold text-[#6929C4]">
                    PLAN
                  </span>
                  <div className="mt-[4px] text-[9px] font-semibold">
                    Solve any classroom / school problem
                  </div>
                </div>
                <div className="px-[10px] py-[9px]">
                  <span className="inline-block rounded-full bg-[#F4EFFE] px-[6px] py-[1.5px] text-[7.5px] font-bold text-[#6929C4]">
                    CREATE
                  </span>
                  <div className="mt-[4px] text-[9px] font-semibold">
                    Create activities / projects / lesson plans
                  </div>
                </div>
                <div className="px-[10px] py-[9px]">
                  <span className="inline-block rounded-full bg-[#F4EFFE] px-[6px] py-[1.5px] text-[7.5px] font-bold text-[#6929C4]">
                    EXPLAIN
                  </span>
                  <div className="mt-[4px] text-[9px] font-semibold">
                    Explain any complex concepts
                  </div>
                </div>
              </div>

              <div className="mt-[17px] px-[12px]">
                <div className="text-[10px] font-semibold">What teachers ask Saathi</div>
                <div className="mt-[6px] rounded-[10px] border border-[#E0E0E0] bg-[#EEEEEE] px-[10px] py-[9px] text-[8.5px] font-medium leading-[1.35]">
                  How can I help children come to school regularly?
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col px-[12px] pt-[12px]">
              <div className="text-[11.5px] font-bold leading-tight text-[#201E22]">
                Your Everyday School Companion
              </div>
              <div className="mt-[4px] text-[8px] leading-[1.35] text-[#585461]">
                Ask any school question, just like talking to a trusted friend — clear answers and next steps.
              </div>
              <div className="mt-[6px] text-[7.5px] font-semibold text-[#2A2433]">
                ✓ Trusted by 2,000+ Teachers, Principals &amp; BEOs
              </div>

              {/* Recreated PRD Text Cards */}
              <div className="mt-[10px] divide-y divide-[#EFEFF4] overflow-hidden rounded-[10px] border border-[#E6E3EE] bg-white">
                <div className="px-[9px] py-[7px]">
                  <div className="text-[7px] font-semibold text-[#6929C4]">01 · Ask Anything</div>
                  <div className="text-[8.5px] font-semibold">Clear answers without the jargon</div>
                </div>
                <div className="px-[9px] py-[7px]">
                  <div className="text-[7px] font-semibold text-[#6929C4]">02 · Think It Through</div>
                  <div className="text-[8.5px] font-semibold">A 30-day improvement plan, built together</div>
                </div>
                <div className="px-[9px] py-[7px]">
                  <div className="text-[7px] font-semibold text-[#6929C4]">03 · Made for You</div>
                  <div className="text-[8.5px] font-semibold">Zero extra budget. Speaks your language.</div>
                </div>
              </div>

              {/* 4-Step Flow Strip */}
              <div className="mt-[8px] grid grid-cols-4 divide-x divide-[#EFEFF4] rounded-[8px] border border-[#E6E3EE] bg-white py-[5px] text-center text-[7px]">
                <div><span className="font-bold text-[#6929C4]">01</span> Ask</div>
                <div><span className="font-bold text-[#6929C4]">02</span> Clarify</div>
                <div><span className="font-bold text-[#6929C4]">03</span> Plan</div>
                <div><span className="font-bold text-[#6929C4]">04</span> Download</div>
              </div>

              {/* Scenario Card Preview */}
              <div className="mt-[8px] rounded-[10px] border border-[#6929C4]/50 bg-white px-[9px] py-[7px]">
                <div className="text-[7px] font-semibold text-[#6929C4]">Attendance · 30-Day Plan</div>
                <div className="mt-[2px] text-[8px] font-semibold leading-[1.3]">
                  &ldquo;Grade 3 &amp; 4 attendance dropped over the last 3 weeks during harvest.&rdquo;
                </div>
              </div>
            </div>
          )}

          <div className="mt-auto px-[12px] pb-[15px]">
            <div className="saathi-cta-gradient flex h-[34px] items-center justify-center rounded-full text-[10.5px] font-semibold text-white">
              Get Started with Saathi
            </div>
          </div>
        </div>

        {/* Thermal Heatmap Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Interactive Pins */}
        <div className="absolute inset-0">
          {visiblePoints.slice(-80).map((pt) => (
            <button
              key={pt.id}
              type="button"
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setHovered(pt)}
              aria-label={`Tap at ${pt.xPct}%, ${pt.yPct}% on ${pt.zone}`}
              style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
              className={`absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 cursor-crosshair rounded-full border border-white transition-transform hover:scale-150 ${
                pt.kind === 'rage'
                  ? 'bg-red-600'
                  : pt.kind === 'cta'
                  ? 'bg-emerald-600'
                  : pt.kind === 'voice'
                  ? 'bg-sky-500'
                  : pt.kind === 'language'
                  ? 'bg-indigo-600'
                  : 'bg-amber-500'
              }`}
            />
          ))}
        </div>

        {visiblePoints.length === 0 && (
          <div className="pointer-events-none absolute inset-x-4 bottom-16 rounded-lg border border-slate-200 bg-white/90 px-3 py-2 text-center text-[11px] text-slate-600">
            0 taps captured yet for Variant {variant}
          </div>
        )}

        {hovered && (
          <div className="pointer-events-none absolute inset-x-2 bottom-16 z-20 rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-2 text-[10.5px] text-white shadow-lg">
            <div className="flex items-center justify-between font-semibold">
              <span className="truncate">{hovered.zone}</span>
              <span className="font-telemetry-mono uppercase text-amber-300">{hovered.kind}</span>
            </div>
            <div className="font-telemetry-mono mt-0.5 flex justify-between text-[10px] text-slate-300">
              <span>
                ({hovered.xPct}%, {hovered.yPct}%)
              </span>
              <span>{hovered.language.toUpperCase()}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TelemetryDashboard({
  selectedInstanceId,
  onSelectInstance,
  onPreviewVariant,
  onInstancesUpdated,
}: TelemetryDashboardProps) {
  const [instances, setInstances] = useState<InstanceSummary[]>([]);
  const [variantFilter, setVariantFilter] = useState<'all' | 'A' | 'B'>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [heatmapLayer, setHeatmapLayer] = useState<HeatmapLayer>('all');
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState<string | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'events'>('overview');

  // New Instance Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMode, setNewMode] = useState<'ab' | 'a' | 'b'>('ab');
  const [newLang, setNewLang] = useState('en');
  const [newVoiceScript, setNewVoiceScript] = useState(
    "Namaste! I'm Saathi, your everyday school companion. Tap Get Started to explore teaching ideas and classroom plans."
  );
  const [creating, setCreating] = useState(false);

  // Audio upload state for current instance
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioStatusMsg, setAudioStatusMsg] = useState<string | null>(null);
  const [editingScript, setEditingScript] = useState('');

  const loadInstances = useCallback(async () => {
    try {
      const res = await fetch('/api/instances');
      if (!res.ok) return;
      const json = (await res.json()) as { instances: InstanceSummary[] };
      setInstances(json.instances || []);
    } catch {
      // Ignore transient error
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/telemetry/dashboard?instanceId=${encodeURIComponent(
          selectedInstanceId
        )}&variant=${encodeURIComponent(variantFilter)}&lang=${encodeURIComponent(langFilter)}`
      );
      if (!res.ok) return;
      const json = (await res.json()) as DashboardPayload;
      setData(json);
      setEditingScript(json.instance.voiceScript || '');
    } finally {
      setLoading(false);
    }
  }, [selectedInstanceId, variantFilter, langFilter]);

  useEffect(() => {
    loadInstances();
  }, [loadInstances]);

  useEffect(() => {
    setLoading(true);
    loadDashboard();
  }, [loadDashboard]);

  // Real-Time Server-Sent Events subscription
  useEffect(() => {
    const es = new EventSource(
      `/api/telemetry/stream?instanceId=${encodeURIComponent(selectedInstanceId)}`
    );
    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);
    es.onmessage = () => {
      loadDashboard();
      loadInstances();
    };
    return () => {
      es.close();
      setSseConnected(false);
    };
  }, [selectedInstanceId, loadDashboard, loadInstances]);

  async function handleResetInstance() {
    await fetch('/api/telemetry/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instanceId: selectedInstanceId }),
    });
    setConfirmReset(false);
    await Promise.all([loadDashboard(), loadInstances()]);
  }

  async function handleCreateInstance(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/instances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          experimentMode: newMode,
          defaultLanguage: newLang,
          voiceScript: newVoiceScript.trim(),
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { instance: { id: string } };
        setShowCreateModal(false);
        setNewName('');
        await loadInstances();
        onSelectInstance(json.instance.id);
        onInstancesUpdated();
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleAudioFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setAudioStatusMsg('Audio file must be under 10 MB');
      return;
    }
    setUploadingAudio(true);
    setAudioStatusMsg(null);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch(`/api/instances/${selectedInstanceId}/audio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type || 'audio/mpeg',
          base64Data,
        }),
      });
      if (res.ok) {
        setAudioStatusMsg(`Uploaded ${file.name}`);
        await loadDashboard();
        onInstancesUpdated();
      } else {
        setAudioStatusMsg('Upload failed');
      }
    } finally {
      setUploadingAudio(false);
      e.target.value = '';
    }
  }

  async function handleRemoveAudio() {
    await fetch(`/api/instances/${selectedInstanceId}/audio`, { method: 'DELETE' });
    setAudioStatusMsg('Custom audio removed');
    await loadDashboard();
    onInstancesUpdated();
  }

  async function handleSaveVoiceScript() {
    await fetch(`/api/instances/${selectedInstanceId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voiceScript: editingScript }),
    });
    setAudioStatusMsg('Transcript saved');
    await loadDashboard();
    onInstancesUpdated();
  }

  function buildShareUrl(variantParam?: VariantType) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const base = `${origin}/?test=${encodeURIComponent(selectedInstanceId)}`;
    return variantParam ? `${base}&v=${variantParam}` : base;
  }

  function copyLink(key: string, url: string) {
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLinkKey(key);
    window.setTimeout(() => setCopiedLinkKey((c) => (c === key ? null : c)), 1800);
  }

  function handleExportCsv() {
    if (!data) return;
    const headers = [
      'id',
      'timestamp',
      'variant',
      'visitorId',
      'sessionId',
      'type',
      'language',
      'targetZone',
      'xPct',
      'yPct',
      'isRageClick',
      'scrollPct',
      'cardsReached',
      'audioPct',
      'dwellMs',
    ];
    const rows = data.recentEvents.map((ev) =>
      [
        ev.id,
        ev.timestamp,
        ev.variant,
        ev.visitorId,
        ev.sessionId,
        ev.type,
        ev.language,
        ev.targetZone,
        ev.xPct ?? '',
        ev.yPct ?? '',
        ev.isRageClick ?? false,
        ev.scrollPct ?? '',
        ev.cardsReached ?? '',
        ev.audioPct ?? '',
        ev.dwellMs ?? '',
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saathi-${selectedInstanceId}-telemetry.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="font-dashboard min-h-dvh w-full bg-[#F8F9FB] text-slate-900">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="saathi-wordmark text-lg font-bold tracking-tight">Saathi</span>
              <span className="text-sm font-bold text-slate-900">PM Telemetry</span>
            </div>

            <span className="text-slate-300">/</span>

            {/* Instance Picker (Switch between new & archived test instances) */}
            <select
              aria-label="Select test instance"
              value={selectedInstanceId}
              onChange={(e) => onSelectInstance(e.target.value)}
              className="h-[34px] max-w-[260px] cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-[#6929C4] focus:outline-none"
            >
              {instances.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name} ({inst.stats.uniqueUsers} users · {inst.stats.totalSessions} sess)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#6929C4] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#571FA8] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Test Instance</span>
            </button>

            <span className="font-telemetry-mono text-[11px] font-medium text-slate-500 whitespace-nowrap">
              {sseConnected ? 'Realtime Live' : 'Syncing'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Variant Preview Launchers */}
            <button
              type="button"
              onClick={() => onPreviewVariant('A')}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Preview Variant A</span>
            </button>
            <button
              type="button"
              onClick={() => onPreviewVariant('B')}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Mic className="h-3.5 w-3.5 text-[#6929C4]" />
              <span>Preview Variant B</span>
            </button>

            <select
              aria-label="Filter by variant"
              value={variantFilter}
              onChange={(e) => setVariantFilter(e.target.value as 'all' | 'A' | 'B')}
              className="h-[34px] cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
            >
              <option value="all">Both Variants (A &amp; B)</option>
              <option value="A">Variant A Only</option>
              <option value="B">Variant B Only</option>
            </select>

            <select
              aria-label="Filter by language"
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              className="h-[34px] cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
            >
              <option value="all">All Languages</option>
              {LANGUAGE_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadDashboard}
              title="Refresh data"
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1">
                <button
                  type="button"
                  onClick={handleResetInstance}
                  className="cursor-pointer rounded bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700"
                >
                  Confirm Reset to 0
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to 0</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6">
        {/* Shareable User Test Links + Variant B Audio Config */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Share Links Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#6929C4]" />
                <h2 className="text-sm font-bold text-slate-900">
                  Shareable Test Links (Admin &amp; Dashboard Hidden from Users)
                </h2>
              </div>
              <span className="font-telemetry-mono text-[11px] text-slate-500">
                Instance: {selectedInstanceId}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: 'split',
                  label: '50/50 A/B Auto-Split Link',
                  url: buildShareUrl(),
                },
                {
                  key: 'varA',
                  label: 'Variant A Direct Link',
                  url: buildShareUrl('A'),
                },
                {
                  key: 'varB',
                  label: 'Variant B Direct Link',
                  url: buildShareUrl('B'),
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-slate-600">
                      {item.label}
                    </div>
                    <div className="font-telemetry-mono truncate text-xs text-slate-800">
                      {item.url}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyLink(item.key, item.url)}
                      className="inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {copiedLinkKey === item.key ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[30px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#6929C4] hover:bg-[#F4EFFE]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Variant B Audio & Spoken Transcript Configuration */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-[#6929C4]" />
                <h2 className="text-sm font-bold text-slate-900">
                  Variant B Voice Audio &amp; Below-Orb Text
                </h2>
              </div>
              {audioStatusMsg && (
                <span className="text-[11px] font-semibold text-emerald-700">
                  {audioStatusMsg}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800">
                    {data?.instance.hasCustomAudio
                      ? `Audio: ${data.instance.audioFileName}`
                      : 'Using built-in multilingual voice synthesis'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Upload MP3/WAV/OGG (max 10MB) for Variant B orb playback
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-2.5 text-xs font-semibold text-white hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingAudio ? 'Uploading...' : 'Upload Audio'}</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileUpload}
                      className="hidden"
                    />
                  </label>
                  {data?.instance.hasCustomAudio && (
                    <button
                      type="button"
                      onClick={handleRemoveAudio}
                      title="Remove custom audio"
                      className="inline-flex h-[30px] cursor-pointer items-center rounded-md border border-slate-200 bg-white px-2 text-xs text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Transcript Displayed Below Orb (English custom / auto-localized for other languages)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingScript}
                    onChange={(e) => setEditingScript(e.target.value)}
                    placeholder="Enter text shown below the voice orb..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#6929C4] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveVoiceScript}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    Save Text
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {data && (
          <>
            {/* Row 1: Real-Time KPI Strip (Starts at 0) */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Unique Users &amp; Sessions</span>
                  <Users className="h-4 w-4 text-[#6929C4]" />
                </div>
                <div className="font-telemetry-mono mt-2 flex items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-slate-900">
                    {data.kpis.uniqueUsers}
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    users · {data.kpis.totalSessions} sessions
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Active in last 60s:{' '}
                  <span className="font-telemetry-mono font-semibold text-emerald-700">
                    {data.kpis.activeUsersNow}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Primary CTA Conversion (CTR)</span>
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="font-telemetry-mono mt-2 flex items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-slate-900">
                    {data.kpis.ctrPct}%
                  </span>
                  <span className="text-xs font-medium text-emerald-700">
                    {data.kpis.ctaClicks} redirects
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Median time-to-CTA:{' '}
                  <span className="font-telemetry-mono font-semibold text-slate-800">
                    {data.kpis.medianTimeToCtaSec}s
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Dead-Click Friction</span>
                  <MousePointerClick className="h-4 w-4 text-amber-600" />
                </div>
                <div className="font-telemetry-mono mt-2 flex items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-slate-900">
                    {data.kpis.deadClickSessionPct}%
                  </span>
                  <span className="text-xs font-medium text-amber-700">
                    {data.kpis.totalDeadClicks} dead taps
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Rage taps (3x+):{' '}
                  <span className="font-telemetry-mono font-semibold text-red-600">
                    {data.kpis.totalRageClicks}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Localization &amp; Dwell</span>
                  <Languages className="h-4 w-4 text-blue-600" />
                </div>
                <div className="font-telemetry-mono mt-2 flex items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-slate-900">
                    {data.kpis.langSwitchRatePct}%
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    switched language
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Avg dwell time:{' '}
                  <span className="font-telemetry-mono font-semibold text-slate-800">
                    {data.kpis.avgDwellSec}s
                  </span>
                </div>
              </div>
            </section>

            {/* Sub-Navigation Tabs inside Dashboard */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'overview', label: 'A/B Comparison & Heatmaps' },
                    {
                      id: 'sessions',
                      label: `Session Journeys (${data.sessionJourneys.length})`,
                    },
                    {
                      id: 'events',
                      label: `Live Event Stream (${data.recentEvents.length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Historical Instances Quick Chips */}
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <FolderPlus className="h-3.5 w-3.5" />
                <span>Total Studies: {instances.length}</span>
              </div>
            </div>

            {activeTab === 'overview' && (
              <>
                {/* A/B Comparison Head-to-Head Scorecard */}
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Variant A vs. Variant B Head-to-Head Comparison
                      </h2>
                      <p className="text-xs text-slate-500">
                        {data.abComparison.statusText}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {data.abComparison.winner !== 'tie' && (
                        <span
                          className={`font-telemetry-mono rounded-lg px-3 py-1.5 text-xs font-bold ${
                            data.abComparison.isSignificant
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          Variant {data.abComparison.winner} +{data.abComparison.relativeLiftPct}%
                          Lift
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <th className="py-2.5 pr-4">PM Experiment Metric</th>
                          <th className="px-3 py-2.5 text-right">
                            Variant A (Cards + Carousel)
                          </th>
                          <th className="px-3 py-2.5 text-right">
                            Variant B (Voice Orb + Text)
                          </th>
                          <th className="pl-3 py-2.5 text-right">Delta (B vs A)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[
                          {
                            label: 'Unique Users',
                            a: data.variantA.uniqueUsers,
                            b: data.variantB.uniqueUsers,
                            unit: '',
                          },
                          {
                            label: 'Total Sessions',
                            a: data.variantA.totalSessions,
                            b: data.variantB.totalSessions,
                            unit: '',
                          },
                          {
                            label: 'Primary CTA Conversion (CTR)',
                            a: data.variantA.ctrPct,
                            b: data.variantB.ctrPct,
                            unit: '%',
                            bold: true,
                          },
                          {
                            label: 'Median Time-to-CTA',
                            a: data.variantA.medianTimeToCtaSec,
                            b: data.variantB.medianTimeToCtaSec,
                            unit: 's',
                          },
                          {
                            label: 'Avg Hero Dwell Time',
                            a: data.variantA.avgDwellSec,
                            b: data.variantB.avgDwellSec,
                            unit: 's',
                          },
                          {
                            label: 'Dead-Click Friction Rate',
                            a: data.variantA.deadClickSessionPct,
                            b: data.variantB.deadClickSessionPct,
                            unit: '%',
                          },
                          {
                            label: 'Language Switch Rate',
                            a: data.variantA.langSwitchRatePct,
                            b: data.variantB.langSwitchRatePct,
                            unit: '%',
                          },
                        ].map((row) => {
                          const delta = Number((row.b - row.a).toFixed(1));
                          return (
                            <tr key={row.label} className="hover:bg-slate-50/70">
                              <td
                                className={`py-2.5 pr-4 ${
                                  row.bold
                                    ? 'font-bold text-slate-900'
                                    : 'font-medium text-slate-700'
                                }`}
                              >
                                {row.label}
                              </td>
                              <td className="font-telemetry-mono px-3 py-2.5 text-right font-semibold text-slate-900">
                                {row.a}
                                {row.unit}
                              </td>
                              <td className="font-telemetry-mono px-3 py-2.5 text-right font-semibold text-slate-900">
                                {row.b}
                                {row.unit}
                              </td>
                              <td
                                className={`font-telemetry-mono pl-3 py-2.5 text-right font-semibold ${
                                  delta > 0
                                    ? 'text-emerald-700'
                                    : delta < 0
                                    ? 'text-amber-700'
                                    : 'text-slate-400'
                                }`}
                              >
                                {delta > 0 ? `+${delta}${row.unit}` : `${delta}${row.unit}`}
                              </td>
                            </tr>
                          );
                        })}
                        <tr>
                          <td className="py-2.5 pr-4 font-medium text-slate-700">
                            Variant-Specific Engagement
                          </td>
                          <td className="font-telemetry-mono px-3 py-2.5 text-right text-slate-700">
                            {data.variantA.carouselScrollRatePct}% carousel swipe ·{' '}
                            {data.variantA.avgCardsViewed}/4 cards
                          </td>
                          <td className="font-telemetry-mono px-3 py-2.5 text-right text-slate-700">
                            {data.variantB.voicePlayRatePct}% played voice ·{' '}
                            {data.variantB.avgAudioProgressPct}% avg listen
                          </td>
                          <td className="pl-3 py-2.5 text-right text-xs text-slate-400">
                            Mode-specific
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Dual Side-by-Side Thermal Heatmaps + Element Audit */}
                <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  {/* Side-by-side Variant A & B Heatmaps */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">
                          Real-Time A/B Thermal Tap Heatmaps
                        </h2>
                        <p className="text-xs text-slate-500">
                          Starts at 0 taps and renders every real tap/dead-click live
                        </p>
                      </div>
                      <div className="flex items-center rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                        {(
                          [
                            { id: 'all', label: 'All Taps' },
                            { id: 'dead', label: 'Dead Clicks' },
                            { id: 'interactive', label: 'CTA / Lang / Voice' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setHeatmapLayer(tab.id)}
                            className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                              heatmapLayer === tab.id
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 justify-items-center gap-6 md:grid-cols-2">
                      <VariantHeatmapCard
                        variant="A"
                        points={data.heatmapPointsA}
                        layer={heatmapLayer}
                      />
                      <VariantHeatmapCard
                        variant="B"
                        points={data.heatmapPointsB}
                        layer={heatmapLayer}
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-5 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Primary CTA
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" /> Language Pill
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Voice Orb
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Dead Click
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Rage Tap
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Element Tap Audit + Variant Funnels */}
                  <div className="flex flex-col gap-6 xl:col-span-5">
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <h2 className="text-sm font-bold text-slate-900">
                        Element Tap &amp; Friction Audit
                      </h2>
                      <p className="pb-3 text-xs text-slate-500">
                        Valid taps vs. attempted taps on static elements
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              <th className="py-2 pr-2">Zone</th>
                              <th className="px-2 py-2">State</th>
                              <th className="px-2 py-2 text-right">Taps</th>
                              <th className="pl-2 py-2 text-right">Share</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {data.zoneBreakdown.map((row) => (
                              <tr key={row.zone} className="hover:bg-slate-50/70">
                                <td className="py-2 pr-2 font-medium text-slate-900">
                                  {row.label}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap">
                                  <span
                                    className={`text-[11px] font-semibold ${
                                      row.interactive ? 'text-emerald-700' : 'text-amber-700'
                                    }`}
                                  >
                                    {row.interactive ? 'Clickable' : 'Static'}
                                  </span>
                                </td>
                                <td className="font-telemetry-mono px-2 py-2 text-right font-semibold text-slate-900">
                                  {row.taps}
                                </td>
                                <td className="font-telemetry-mono pl-2 py-2 text-right text-slate-600">
                                  {row.sharePct}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Variant A Carousel Funnel & Variant B Voice Funnel */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <h2 className="text-sm font-bold text-slate-900">
                        Variant Engagement Funnels
                      </h2>
                      <p className="pb-3 text-xs text-slate-500">
                        Variant A Carousel Reach vs. Variant B Voice Completion
                      </p>

                      <div className="space-y-4">
                        <div>
                          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                            <span>Variant A · Prompt Carousel Reach</span>
                            <Flame className="h-3.5 w-3.5 text-[#6929C4]" />
                          </div>
                          <div className="space-y-2">
                            {data.carouselFunnel.map((c) => (
                              <div key={c.cardNum} className="space-y-1">
                                <div className="flex justify-between text-[11px]">
                                  <span className="text-slate-700">{c.label}</span>
                                  <span className="font-telemetry-mono text-slate-600">
                                    {c.sessions} ({c.pct}%)
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-[#6929C4]"
                                    style={{ width: `${c.pct}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-slate-100 pt-3">
                          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                            <span>Variant B · Voice Audio Funnel</span>
                            <Mic className="h-3.5 w-3.5 text-sky-600" />
                          </div>
                          <div className="space-y-2">
                            {data.voiceFunnel.map((v) => (
                              <div key={v.label} className="space-y-1">
                                <div className="flex justify-between text-[11px]">
                                  <span className="text-slate-700">{v.label}</span>
                                  <span className="font-telemetry-mono text-slate-600">
                                    {v.sessions} ({v.pct}%)
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-sky-500"
                                    style={{ width: `${v.pct}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Language Breakdown Matrix */}
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="text-sm font-bold text-slate-900">
                    Language Localization Conversion Matrix
                  </h2>
                  <p className="pb-3 text-xs text-slate-500">
                    Tracks user count, sessions, and Primary CTA conversion per language
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <th className="py-2 pr-3">Language</th>
                          <th className="px-2 py-2 text-right">Users</th>
                          <th className="px-2 py-2 text-right">Sessions</th>
                          <th className="px-2 py-2 text-right">Share</th>
                          <th className="px-2 py-2 text-right">Dead Clicks</th>
                          <th className="pl-2 py-2 text-right">CTA CTR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.languageBreakdown.map((lang) => (
                          <tr key={lang.code} className="hover:bg-slate-50/70">
                            <td className="py-2.5 pr-3 font-semibold text-slate-900">
                              {lang.label}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2.5 text-right text-slate-800">
                              {lang.uniqueUsers}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2.5 text-right text-slate-700">
                              {lang.sessions}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2.5 text-right text-slate-600">
                              {lang.sharePct}%
                            </td>
                            <td className="font-telemetry-mono px-2 py-2.5 text-right text-amber-700">
                              {lang.deadClickPct}%
                            </td>
                            <td className="font-telemetry-mono pl-2 py-2.5 text-right font-bold text-emerald-700">
                              {lang.ctrPct}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {activeTab === 'sessions' && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="pb-3">
                  <h2 className="text-sm font-bold text-slate-900">
                    Individual User Session Journeys
                  </h2>
                  <p className="text-xs text-slate-500">
                    Click any session row to inspect its step-by-step event timeline
                  </p>
                </div>

                {data.sessionJourneys.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-500">
                    0 sessions recorded yet in this test instance. Share the test link or preview
                    Variant A / B to start capturing sessions.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <th className="py-2 pr-2" />
                          <th className="py-2 pr-3">Session / User</th>
                          <th className="px-2 py-2">Variant</th>
                          <th className="px-2 py-2">Lang</th>
                          <th className="px-2 py-2">Device</th>
                          <th className="px-2 py-2 text-right">Dwell</th>
                          <th className="px-2 py-2 text-right">Dead Taps</th>
                          <th className="px-2 py-2 text-right">Converted</th>
                          <th className="pl-2 py-2 text-right">Last Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.sessionJourneys.map((s) => {
                          const isOpen = expandedSessionId === s.sessionId;
                          return (
                            <React.Fragment key={s.sessionId}>
                              <tr
                                onClick={() =>
                                  setExpandedSessionId(isOpen ? null : s.sessionId)
                                }
                                className="cursor-pointer hover:bg-slate-50"
                              >
                                <td className="py-2.5 pr-2 text-slate-400">
                                  {isOpen ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </td>
                                <td className="font-telemetry-mono py-2.5 pr-3 text-slate-800 whitespace-nowrap">
                                  {s.sessionId} · <span className="text-slate-500">{s.visitorId}</span>
                                </td>
                                <td className="px-2 py-2.5 font-semibold text-[#6929C4]">
                                  Variant {s.variant}
                                </td>
                                <td className="font-telemetry-mono px-2 py-2.5 uppercase text-slate-700">
                                  {s.finalLang}
                                </td>
                                <td className="px-2 py-2.5 capitalize text-slate-600">
                                  {s.deviceType}
                                </td>
                                <td className="font-telemetry-mono px-2 py-2.5 text-right text-slate-700">
                                  {s.dwellSec}s
                                </td>
                                <td className="font-telemetry-mono px-2 py-2.5 text-right text-amber-700">
                                  {s.deadClicks}
                                </td>
                                <td className="px-2 py-2.5 text-right font-semibold">
                                  <span
                                    className={
                                      s.didCta ? 'text-emerald-700' : 'text-slate-400'
                                    }
                                  >
                                    {s.didCta ? 'Yes (CTA)' : 'No'}
                                  </span>
                                </td>
                                <td className="font-telemetry-mono pl-2 py-2.5 text-right text-slate-500 whitespace-nowrap">
                                  {new Date(s.lastActiveAt).toLocaleTimeString()}
                                </td>
                              </tr>
                              {isOpen && (
                                <tr className="bg-slate-50/80">
                                  <td colSpan={9} className="px-6 py-3">
                                    <div className="space-y-1.5">
                                      {s.timeline.map((ev) => (
                                        <div
                                          key={ev.id}
                                          className="flex flex-wrap items-center gap-3 text-[11px]"
                                        >
                                          <span className="font-telemetry-mono text-slate-400">
                                            {new Date(ev.timestamp).toLocaleTimeString()}
                                          </span>
                                          <span className="font-telemetry-mono font-semibold text-slate-800">
                                            {ev.type}
                                          </span>
                                          <span className="text-slate-600">
                                            zone: {ev.targetZone}
                                          </span>
                                          {typeof ev.xPct === 'number' && (
                                            <span className="font-telemetry-mono text-slate-500">
                                              ({ev.xPct}%, {ev.yPct}%)
                                            </span>
                                          )}
                                          {ev.meta && (
                                            <span className="text-slate-500">{ev.meta}</span>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {activeTab === 'events' && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Real-Time Telemetry Event Stream
                    </h2>
                    <p className="text-xs text-slate-500">
                      Latest 60 events streamed directly from users on this instance
                    </p>
                  </div>
                  <span className="font-telemetry-mono text-xs text-slate-500">
                    {data.recentEvents.length} events
                  </span>
                </div>

                {data.recentEvents.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-500">
                    0 events captured yet. Open a test link or preview Variant A / B to see live
                    events appear here instantly.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <th className="py-2 pr-3">Time</th>
                          <th className="px-2 py-2">Variant</th>
                          <th className="px-2 py-2">User</th>
                          <th className="px-2 py-2">Event</th>
                          <th className="px-2 py-2">Target Zone</th>
                          <th className="px-2 py-2">Lang</th>
                          <th className="px-2 py-2 text-right">Coords</th>
                          <th className="pl-3 py-2">Detail</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.recentEvents.map((ev) => (
                          <tr key={ev.id} className="hover:bg-slate-50/70">
                            <td className="font-telemetry-mono py-2 pr-3 text-slate-500 whitespace-nowrap">
                              {new Date(ev.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="px-2 py-2 font-semibold text-[#6929C4]">
                              {ev.variant}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2 text-slate-500 whitespace-nowrap">
                              {ev.visitorId.slice(0, 10)}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2 font-semibold text-slate-900 whitespace-nowrap">
                              {ev.type}
                            </td>
                            <td className="px-2 py-2 text-slate-700 whitespace-nowrap">
                              {ev.targetZone}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2 uppercase text-slate-600">
                              {ev.language}
                            </td>
                            <td className="font-telemetry-mono px-2 py-2 text-right text-slate-600 whitespace-nowrap">
                              {typeof ev.xPct === 'number'
                                ? `${ev.xPct}%, ${ev.yPct}%`
                                : '—'}
                            </td>
                            <td className="pl-3 py-2 text-slate-600 whitespace-nowrap">
                              {ev.meta ||
                                (ev.scrollPct !== undefined
                                  ? `Carousel ${ev.scrollPct}% (Card ${ev.cardsReached ?? 1}/4)`
                                  : ev.audioPct !== undefined
                                  ? `Audio ${ev.audioPct}%`
                                  : ev.dwellMs !== undefined
                                  ? `Dwell ${(ev.dwellMs / 1000).toFixed(1)}s`
                                  : '—')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* Create New Test Instance Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-bold text-slate-900">
                Create New A/B Test Instance
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInstance} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Study / Instance Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Hindi Teachers Batch 2 — A/B Test"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#6929C4] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Shared Link Routing
                  </label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as 'ab' | 'a' | 'b')}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-800"
                  >
                    <option value="ab">50/50 A/B Split</option>
                    <option value="a">Variant A Only</option>
                    <option value="b">Variant B Only</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Default Language
                  </label>
                  <select
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-800"
                  >
                    {LANGUAGE_LIST.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Variant B Below-Orb Voice Script
                </label>
                <textarea
                  rows={3}
                  value={newVoiceScript}
                  onChange={(e) => setNewVoiceScript(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-[#6929C4] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="cursor-pointer rounded-lg bg-[#6929C4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#571FA8] disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create Instance (0 Events)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
