import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

export type VariantType = 'A' | 'B';
export type ExperimentMode = 'ab' | 'a' | 'b';

export type TelemetryEventType =
  | 'hero_view'
  | 'hero_heartbeat'
  | 'language_dropdown_open'
  | 'language_change'
  | 'cta_click'
  | 'dead_click'
  | 'carousel_scroll'
  | 'voice_play'
  | 'voice_progress'
  | 'voice_complete'
  | 'hero_dwell';

export interface TestInstance {
  id: string;
  name: string;
  experimentMode: ExperimentMode;
  defaultLanguage: string;
  createdAt: string;
  archived?: boolean;
  voiceScript?: string;
  audioFileName?: string;
  audioMimeType?: string;
  audioStorageFile?: string;
}

export interface TelemetryEventRecord {
  id: string;
  instanceId: string;
  variant: VariantType;
  visitorId: string;
  sessionId: string;
  timestamp: string;
  type: TelemetryEventType;
  language: string;
  targetZone: string;
  xPct?: number;
  yPct?: number;
  isRageClick?: boolean;
  scrollPct?: number;
  cardsReached?: number;
  audioPct?: number;
  dwellMs?: number;
  fromLang?: string;
  toLang?: string;
  deviceType?: 'mobile' | 'desktop';
  meta?: string;
}

const DATA_DIR = path.resolve(__dirname, '.data');
const AUDIO_DIR = path.join(DATA_DIR, 'audio');
const INSTANCES_FILE = path.join(DATA_DIR, 'instances.json');
const EVENTS_FILE = path.join(DATA_DIR, 'telemetry-events.json');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

function createDefaultInstance(): TestInstance {
  return {
    id: 'saathi-ab-01',
    name: 'Hero A/B Test · Study #1',
    experimentMode: 'ab',
    defaultLanguage: 'en',
    createdAt: new Date().toISOString(),
    voiceScript:
      "Namaste! I'm Saathi, your school improvement companion. Ask any teaching question, or share a challenge like attendance or learning gaps. I'll ask up to three quick questions and prepare a practical 30-day plan you can download.",
  };
}

function readInstances(): TestInstance[] {
  ensureDirs();
  try {
    if (!fs.existsSync(INSTANCES_FILE)) {
      const initial = [createDefaultInstance()];
      fs.writeFileSync(INSTANCES_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const parsed = JSON.parse(fs.readFileSync(INSTANCES_FILE, 'utf-8'));
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    const fallback = [createDefaultInstance()];
    fs.writeFileSync(INSTANCES_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  } catch {
    return [createDefaultInstance()];
  }
}

function writeInstances(instances: TestInstance[]) {
  ensureDirs();
  fs.writeFileSync(INSTANCES_FILE, JSON.stringify(instances, null, 2), 'utf-8');
}

function readEvents(): TelemetryEventRecord[] {
  ensureDirs();
  try {
    if (!fs.existsSync(EVENTS_FILE)) {
      return [];
    }
    const parsed = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEvents(events: TelemetryEventRecord[]) {
  ensureDirs();
  const trimmed = events.slice(-10000);
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(trimmed, null, 2), 'utf-8');
}

// SSE subscribers for real-time telemetry updates
const sseClients = new Set<{ id: string; instanceId: string; res: express.Response }>();

function notifyTelemetrySubscribers(event: TelemetryEventRecord) {
  const payload = JSON.stringify({
    type: 'event',
    instanceId: event.instanceId,
    variant: event.variant,
    eventType: event.type,
    timestamp: event.timestamp,
  });
  for (const client of sseClients) {
    if (client.instanceId === 'all' || client.instanceId === event.instanceId) {
      try {
        client.res.write(`data: ${payload}\n\n`);
      } catch {
        sseClients.delete(client);
      }
    }
  }
}

function notifyResetSubscribers(instanceId: string) {
  const payload = JSON.stringify({ type: 'reset', instanceId });
  for (const client of sseClients) {
    if (client.instanceId === 'all' || client.instanceId === instanceId) {
      try {
        client.res.write(`data: ${payload}\n\n`);
      } catch {
        sseClients.delete(client);
      }
    }
  }
}

// Server-side Google Translate cache
const translationCache = new Map<string, string>();

async function translateViaGoogle(text: string, targetLang: string): Promise<string> {
  if (!text.trim() || targetLang === 'en') return text;
  const cacheKey = `${targetLang}::${text}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
    targetLang
  )}&dt=t&q=${encodeURIComponent(text)}`;

  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) {
    throw new Error(`Google Translate HTTP ${response.status}`);
  }

  const data = (await response.json()) as Array<Array<[string, string]>>;
  const translated = Array.isArray(data?.[0])
    ? data[0].map((seg) => seg?.[0] ?? '').join('')
    : text;

  const finalOut = translated.trim() || text;
  translationCache.set(cacheKey, finalOut);
  return finalOut;
}

interface SessionAgg {
  sessionId: string;
  visitorId: string;
  variant: VariantType;
  initialLang: string;
  finalLang: string;
  switchedLang: boolean;
  openedDropdown: boolean;
  didCta: boolean;
  ctaDwellMs?: number;
  dwellMs: number;
  deadClicks: number;
  rageClicks: number;
  scrolledCarousel: boolean;
  maxCardsReached: number;
  playedVoice: boolean;
  maxAudioPct: number;
  completedVoice: boolean;
  deviceType: 'mobile' | 'desktop';
  startedAt: string;
  lastActiveAt: string;
  events: TelemetryEventRecord[];
}

function buildSessions(events: TelemetryEventRecord[]): SessionAgg[] {
  const map = new Map<string, SessionAgg>();
  for (const ev of events) {
    let s = map.get(ev.sessionId);
    if (!s) {
      s = {
        sessionId: ev.sessionId,
        visitorId: ev.visitorId || ev.sessionId,
        variant: ev.variant === 'B' ? 'B' : 'A',
        initialLang: ev.language || 'en',
        finalLang: ev.language || 'en',
        switchedLang: false,
        openedDropdown: false,
        didCta: false,
        dwellMs: 0,
        deadClicks: 0,
        rageClicks: 0,
        scrolledCarousel: false,
        maxCardsReached: 1,
        playedVoice: false,
        maxAudioPct: 0,
        completedVoice: false,
        deviceType: ev.deviceType || 'mobile',
        startedAt: ev.timestamp,
        lastActiveAt: ev.timestamp,
        events: [],
      };
      map.set(ev.sessionId, s);
    }

    s.events.push(ev);
    if (ev.timestamp > s.lastActiveAt) s.lastActiveAt = ev.timestamp;
    if (ev.timestamp < s.startedAt) s.startedAt = ev.timestamp;

    if (ev.type === 'language_dropdown_open') s.openedDropdown = true;
    if (ev.type === 'language_change' && ev.toLang) {
      s.finalLang = ev.toLang;
      if (ev.toLang !== s.initialLang) s.switchedLang = true;
    }
    if (ev.type === 'cta_click') {
      s.didCta = true;
      s.finalLang = ev.language || s.finalLang;
      if (typeof ev.dwellMs === 'number') s.ctaDwellMs = ev.dwellMs;
    }
    if (ev.type === 'dead_click') {
      s.deadClicks += 1;
      if (ev.isRageClick) s.rageClicks += 1;
    }
    if (ev.type === 'carousel_scroll') {
      s.scrolledCarousel = true;
      if (ev.cardsReached && ev.cardsReached > s.maxCardsReached) {
        s.maxCardsReached = ev.cardsReached;
      }
    }
    if (ev.type === 'voice_play') {
      s.playedVoice = true;
    }
    if (ev.type === 'voice_progress' && typeof ev.audioPct === 'number') {
      s.playedVoice = true;
      if (ev.audioPct > s.maxAudioPct) s.maxAudioPct = ev.audioPct;
    }
    if (ev.type === 'voice_complete') {
      s.playedVoice = true;
      s.completedVoice = true;
      s.maxAudioPct = 100;
    }
    if (ev.type === 'hero_dwell' && typeof ev.dwellMs === 'number' && ev.dwellMs > s.dwellMs) {
      s.dwellMs = ev.dwellMs;
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    b.lastActiveAt.localeCompare(a.lastActiveAt)
  );
}

function computeVariantMetrics(sessions: SessionAgg[], events: TelemetryEventRecord[]) {
  const uniqueUsers = new Set(sessions.map((s) => s.visitorId)).size;
  const totalSessions = sessions.length;
  const nowMs = Date.now();
  const activeUsersNow = new Set(
    sessions
      .filter((s) => nowMs - new Date(s.lastActiveAt).getTime() <= 60_000)
      .map((s) => s.visitorId)
  ).size;

  const ctaClicks = sessions.filter((s) => s.didCta).length;
  const ctrPct = totalSessions > 0 ? Number(((ctaClicks / totalSessions) * 100).toFixed(1)) : 0;
  const userCtrPct = uniqueUsers > 0 ? Number(((ctaClicks / uniqueUsers) * 100).toFixed(1)) : 0;

  const ctaDwells = sessions
    .map((s) => s.ctaDwellMs)
    .filter((v): v is number => typeof v === 'number' && v > 0)
    .sort((a, b) => a - b);
  const medianTimeToCtaSec =
    ctaDwells.length > 0
      ? Number((ctaDwells[Math.floor(ctaDwells.length / 2)] / 1000).toFixed(1))
      : 0;

  const allDwells = sessions.map((s) => s.dwellMs).filter((v) => v > 0);
  const avgDwellSec =
    allDwells.length > 0
      ? Number((allDwells.reduce((a, b) => a + b, 0) / allDwells.length / 1000).toFixed(1))
      : 0;

  const sessionsWithDeadClicks = sessions.filter((s) => s.deadClicks > 0).length;
  const deadClickSessionPct =
    totalSessions > 0
      ? Number(((sessionsWithDeadClicks / totalSessions) * 100).toFixed(1))
      : 0;
  const totalDeadClicks = events.filter((e) => e.type === 'dead_click').length;
  const totalRageClicks = events.filter((e) => e.type === 'dead_click' && e.isRageClick).length;

  const sessionsScrolledCarousel = sessions.filter((s) => s.scrolledCarousel).length;
  const carouselScrollRatePct =
    totalSessions > 0
      ? Number(((sessionsScrolledCarousel / totalSessions) * 100).toFixed(1))
      : 0;
  const avgCardsViewed =
    totalSessions > 0
      ? Number(
          (
            sessions.reduce((acc, s) => acc + s.maxCardsReached, 0) / totalSessions
          ).toFixed(2)
        )
      : 0;

  const voicePlayedSessions = sessions.filter((s) => s.playedVoice).length;
  const voicePlayRatePct =
    totalSessions > 0
      ? Number(((voicePlayedSessions / totalSessions) * 100).toFixed(1))
      : 0;
  const voiceCompletedSessions = sessions.filter((s) => s.completedVoice).length;
  const voiceCompletionPct =
    voicePlayedSessions > 0
      ? Number(((voiceCompletedSessions / voicePlayedSessions) * 100).toFixed(1))
      : 0;
  const avgAudioProgressPct =
    voicePlayedSessions > 0
      ? Number(
          (
            sessions
              .filter((s) => s.playedVoice)
              .reduce((acc, s) => acc + s.maxAudioPct, 0) / voicePlayedSessions
          ).toFixed(1)
        )
      : 0;

  const switchedSessions = sessions.filter((s) => s.switchedLang).length;
  const langSwitchRatePct =
    totalSessions > 0
      ? Number(((switchedSessions / totalSessions) * 100).toFixed(1))
      : 0;

  return {
    uniqueUsers,
    activeUsersNow,
    totalSessions,
    ctaClicks,
    ctrPct,
    userCtrPct,
    medianTimeToCtaSec,
    avgDwellSec,
    deadClickSessionPct,
    totalDeadClicks,
    totalRageClicks,
    carouselScrollRatePct,
    avgCardsViewed,
    voicePlayRatePct,
    voiceCompletionPct,
    avgAudioProgressPct,
    langSwitchRatePct,
  };
}

// Two-proportion z-test for A/B statistical significance
function computeAbSignificance(
  nA: number,
  cA: number,
  nB: number,
  cB: number
) {
  if (nA === 0 || nB === 0) {
    return {
      winner: 'tie' as const,
      relativeLiftPct: 0,
      confidencePct: 0,
      isSignificant: false,
      statusText: 'Waiting for traffic in both Variant A and Variant B',
    };
  }

  const pA = cA / nA;
  const pB = cB / nB;
  const winner = pA === pB ? ('tie' as const) : pB > pA ? ('B' as const) : ('A' as const);
  const base = Math.max(0.0001, Math.min(pA, pB));
  const diff = Math.abs(pB - pA);
  const relativeLiftPct =
    pA === 0 && pB === 0
      ? 0
      : Number(((diff / (pA > 0 ? pA : base)) * 100).toFixed(1));

  const pooled = (cA + cB) / (nA + nB);
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / nA + 1 / nB));

  if (se === 0 || nA < 5 || nB < 5) {
    return {
      winner,
      relativeLiftPct,
      confidencePct: 0,
      isSignificant: false,
      statusText: `Collecting baseline sample (${nA} A · ${nB} B sessions). Need ≥ 10/variant for confidence.`,
    };
  }

  const z = Math.abs(pB - pA) / se;
  // Approximate two-sided normal CDF confidence
  const t = 1 / (1 + 0.2316419 * z);
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const prob =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const pValue = Math.min(1, Math.max(0, 2 * prob));
  const confidencePct = Number(((1 - pValue) * 100).toFixed(1));
  const isSignificant = confidencePct >= 90;

  return {
    winner,
    relativeLiftPct,
    confidencePct,
    isSignificant,
    statusText: isSignificant
      ? `Variant ${winner} leads with ${confidencePct}% statistical confidence`
      : `Directional lead for Variant ${winner} (${confidencePct}% confidence — keep collecting)`,
  };
}

function buildHeatmapPoints(events: TelemetryEventRecord[]) {
  return events
    .filter(
      (e) =>
        typeof e.xPct === 'number' &&
        typeof e.yPct === 'number' &&
        (e.type === 'cta_click' ||
          e.type === 'dead_click' ||
          e.type === 'language_dropdown_open' ||
          e.type === 'language_change' ||
          e.type === 'voice_play')
    )
    .map((e) => ({
      id: e.id,
      variant: e.variant,
      xPct: e.xPct!,
      yPct: e.yPct!,
      kind:
        e.type === 'dead_click'
          ? e.isRageClick
            ? ('rage' as const)
            : ('dead' as const)
          : e.type === 'cta_click'
          ? ('cta' as const)
          : e.type === 'voice_play'
          ? ('voice' as const)
          : ('language' as const),
      zone: e.targetZone,
      language: e.language,
      timestamp: e.timestamp,
    }));
}

function buildZoneBreakdown(points: ReturnType<typeof buildHeatmapPoints>, variantFilter: string) {
  const defs: Array<{
    zone: string;
    label: string;
    variantScope: 'both' | 'A' | 'B';
    interactive: boolean;
    recommendation: string;
  }> = [
    {
      zone: 'primary_cta',
      label: 'Primary CTA ("Get Started with Saathi")',
      variantScope: 'both',
      interactive: true,
      recommendation: 'Primary redirect to saathi.shikshalokam.org',
    },
    {
      zone: 'language_selector',
      label: 'Language Selector Pill',
      variantScope: 'both',
      interactive: true,
      recommendation: 'Localization switch intent above the fold',
    },
    {
      zone: 'capability_plan',
      label: 'PLAN Row (Static Card)',
      variantScope: 'A',
      interactive: false,
      recommendation: 'Measures curiosity taps on non-interactive PLAN card',
    },
    {
      zone: 'capability_create',
      label: 'CREATE Row (Static Card)',
      variantScope: 'A',
      interactive: false,
      recommendation: 'Measures curiosity taps on non-interactive CREATE card',
    },
    {
      zone: 'capability_explain',
      label: 'EXPLAIN Row (Static Card)',
      variantScope: 'A',
      interactive: false,
      recommendation: 'Measures curiosity taps on non-interactive EXPLAIN card',
    },
    {
      zone: 'carousel_card',
      label: 'Prompt Carousel Cards (Scrollable)',
      variantScope: 'A',
      interactive: false,
      recommendation: 'Tracks taps on sample teacher prompts while swiping',
    },
    {
      zone: 'voice_orb',
      label: 'Voice Assistant Orb',
      variantScope: 'B',
      interactive: true,
      recommendation: 'Captures taps to trigger/replay Saathi voice introduction',
    },
    {
      zone: 'voice_caption',
      label: 'Voice Transcript Caption',
      variantScope: 'B',
      interactive: false,
      recommendation: 'Tracks users tapping the live spoken text next to the orb',
    },
    {
      zone: 'variant_b_cards',
      label: 'PRD Workflow Text Cards (Ask / Plan / Field)',
      variantScope: 'B',
      interactive: false,
      recommendation: 'Measures curiosity taps on Variant B PRD capability cards',
    },
    {
      zone: 'variant_b_flow_steps',
      label: '4-Step Challenge-to-Plan Strip',
      variantScope: 'B',
      interactive: false,
      recommendation: 'Tracks taps on the 4-step MIP workflow strip',
    },
    {
      zone: 'variant_b_scenario_preview',
      label: 'Scenario Output Preview Card',
      variantScope: 'B',
      interactive: false,
      recommendation: 'Tracks taps on the live MIP / Knowledge output snapshot',
    },
    {
      zone: 'trusted_badge',
      label: 'Trusted by 2,000+ Schools Proof',
      variantScope: 'both',
      interactive: false,
      recommendation: 'Tracks trust-proof curiosity taps',
    },
  ];

  const filteredDefs = defs.filter(
    (d) =>
      variantFilter === 'all' ||
      d.variantScope === 'both' ||
      d.variantScope === variantFilter
  );

  const totalTaps = points.length || 1;
  return filteredDefs.map((zd) => {
    const matching = points.filter((p) =>
      zd.zone === 'carousel_card'
        ? p.zone.startsWith('carousel_card_') || p.zone === 'prompt_carousel'
        : p.zone === zd.zone
    );
    return {
      zone: zd.zone,
      label: zd.label,
      variantScope: zd.variantScope,
      interactive: zd.interactive,
      taps: matching.length,
      sharePct:
        points.length > 0 ? Number(((matching.length / totalTaps) * 100).toFixed(1)) : 0,
      rageClicks: matching.filter((p) => p.kind === 'rage').length,
      recommendation: zd.recommendation,
    };
  });
}

function buildDashboardPayload(
  instance: TestInstance,
  allInstanceEvents: TelemetryEventRecord[],
  variantFilter: string,
  langFilter: string
) {
  const allSessions = buildSessions(allInstanceEvents);

  // Filter by language first so A/B comparison respects language filter cleanly
  const langSessions =
    langFilter && langFilter !== 'all'
      ? allSessions.filter((s) => s.finalLang === langFilter)
      : allSessions;
  const langSessionIds = new Set(langSessions.map((s) => s.sessionId));
  const langEvents = allInstanceEvents.filter((e) => langSessionIds.has(e.sessionId));

  // Separate Variant A and Variant B for A/B comparison
  const sessionsA = langSessions.filter((s) => s.variant === 'A');
  const eventsA = langEvents.filter((e) => e.variant === 'A');
  const sessionsB = langSessions.filter((s) => s.variant === 'B');
  const eventsB = langEvents.filter((e) => e.variant === 'B');

  const metricsA = computeVariantMetrics(sessionsA, eventsA);
  const metricsB = computeVariantMetrics(sessionsB, eventsB);
  const abComparison = computeAbSignificance(
    metricsA.totalSessions,
    metricsA.ctaClicks,
    metricsB.totalSessions,
    metricsB.ctaClicks
  );

  // Apply variant filter for detailed KPIs / events / zone breakdown
  const filteredSessions =
    variantFilter === 'A'
      ? sessionsA
      : variantFilter === 'B'
      ? sessionsB
      : langSessions;
  const filteredEvents =
    variantFilter === 'A'
      ? eventsA
      : variantFilter === 'B'
      ? eventsB
      : langEvents;

  const kpis = computeVariantMetrics(filteredSessions, filteredEvents);
  const heatmapPointsA = buildHeatmapPoints(eventsA);
  const heatmapPointsB = buildHeatmapPoints(eventsB);
  const activeHeatmapPoints = buildHeatmapPoints(filteredEvents);
  const zoneBreakdown = buildZoneBreakdown(activeHeatmapPoints, variantFilter);

  // Variant A Carousel Reach Funnel
  const carouselFunnel = [1, 2, 3, 4].map((cardNum) => {
    const reached = sessionsA.filter((s) => s.maxCardsReached >= cardNum).length;
    return {
      cardNum,
      label: `Prompt Card ${cardNum}`,
      sessions: reached,
      pct:
        sessionsA.length > 0
          ? Number(((reached / sessionsA.length) * 100).toFixed(1))
          : 0,
    };
  });

  // Variant B Voice Audio Funnel
  const voiceFunnel = [
    {
      label: 'Viewed Variant B',
      sessions: sessionsB.length,
      pct: sessionsB.length > 0 ? 100 : 0,
    },
    {
      label: 'Started Voice Audio',
      sessions: sessionsB.filter((s) => s.playedVoice).length,
      pct: metricsB.voicePlayRatePct,
    },
    {
      label: 'Listened ≥ 50%',
      sessions: sessionsB.filter((s) => s.maxAudioPct >= 50).length,
      pct:
        sessionsB.length > 0
          ? Number(
              (
                (sessionsB.filter((s) => s.maxAudioPct >= 50).length / sessionsB.length) *
                100
              ).toFixed(1)
            )
          : 0,
    },
    {
      label: 'Completed Audio',
      sessions: sessionsB.filter((s) => s.completedVoice).length,
      pct:
        sessionsB.length > 0
          ? Number(
              (
                (sessionsB.filter((s) => s.completedVoice).length / sessionsB.length) *
                100
              ).toFixed(1)
            )
          : 0,
    },
  ];

  // Language Breakdown across active variant filter
  const variantAllLangSessions =
    variantFilter === 'A'
      ? allSessions.filter((s) => s.variant === 'A')
      : variantFilter === 'B'
      ? allSessions.filter((s) => s.variant === 'B')
      : allSessions;

  const langMeta: Array<{ code: string; label: string }> = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'mr', label: 'मराठी (Marathi)' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'bn', label: 'বাংলা (Bengali)' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  ];

  const languageBreakdown = langMeta
    .map(({ code, label }) => {
      const group = variantAllLangSessions.filter((s) => s.finalLang === code);
      if (group.length === 0 && !['en', 'hi', 'kn', 'ta', 'mr'].includes(code)) return null;
      const gCta = group.filter((s) => s.didCta).length;
      const gDead = group.filter((s) => s.deadClicks > 0).length;
      const gUsers = new Set(group.map((s) => s.visitorId)).size;
      return {
        code,
        label,
        uniqueUsers: gUsers,
        sessions: group.length,
        sharePct:
          variantAllLangSessions.length > 0
            ? Number(((group.length / variantAllLangSessions.length) * 100).toFixed(1))
            : 0,
        ctaClicks: gCta,
        ctrPct: group.length > 0 ? Number(((gCta / group.length) * 100).toFixed(1)) : 0,
        deadClickPct:
          group.length > 0 ? Number(((gDead / group.length) * 100).toFixed(1)) : 0,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  // Recent sessions (with timeline) for old/current instance inspection
  const sessionJourneys = filteredSessions.slice(0, 50).map((s) => ({
    sessionId: s.sessionId,
    visitorId: s.visitorId,
    variant: s.variant,
    initialLang: s.initialLang,
    finalLang: s.finalLang,
    deviceType: s.deviceType,
    didCta: s.didCta,
    dwellSec: Number((s.dwellMs / 1000).toFixed(1)),
    deadClicks: s.deadClicks,
    rageClicks: s.rageClicks,
    maxCardsReached: s.maxCardsReached,
    maxAudioPct: s.maxAudioPct,
    startedAt: s.startedAt,
    lastActiveAt: s.lastActiveAt,
    eventCount: s.events.length,
    timeline: [...s.events]
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map((ev) => ({
        id: ev.id,
        type: ev.type,
        targetZone: ev.targetZone,
        language: ev.language,
        xPct: ev.xPct,
        yPct: ev.yPct,
        timestamp: ev.timestamp,
        meta: ev.meta,
      })),
  }));

  const recentEvents = [...filteredEvents]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 60);

  return {
    instance: {
      id: instance.id,
      name: instance.name,
      experimentMode: instance.experimentMode,
      defaultLanguage: instance.defaultLanguage,
      createdAt: instance.createdAt,
      hasCustomAudio: Boolean(instance.audioStorageFile),
      audioFileName: instance.audioFileName,
      voiceScript: instance.voiceScript,
    },
    kpis,
    variantA: metricsA,
    variantB: metricsB,
    abComparison,
    heatmapPointsA,
    heatmapPointsB,
    activeHeatmapPoints,
    zoneBreakdown,
    carouselFunnel,
    voiceFunnel,
    languageBreakdown,
    sessionJourneys,
    recentEvents,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  // SSE stream for real-time PM dashboard updates
  app.get('/api/telemetry/stream', (req, res) => {
    const instanceId = String(req.query.instanceId || 'all');
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const client = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      instanceId,
      res,
    };
    sseClients.add(client);
    res.write(`data: ${JSON.stringify({ type: 'connected', instanceId })}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(client);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(client);
    });
  });

  // List all test instances with quick stats
  app.get('/api/instances', (_req, res) => {
    const instances = readInstances();
    const events = readEvents();
    const enriched = instances.map((inst) => {
      const instEvents = events.filter((e) => e.instanceId === inst.id);
      const sessions = buildSessions(instEvents);
      const sA = sessions.filter((s) => s.variant === 'A');
      const sB = sessions.filter((s) => s.variant === 'B');
      const ctaA = sA.filter((s) => s.didCta).length;
      const ctaB = sB.filter((s) => s.didCta).length;
      const uniqueUsers = new Set(sessions.map((s) => s.visitorId)).size;
      return {
        ...inst,
        hasCustomAudio: Boolean(inst.audioStorageFile),
        stats: {
          uniqueUsers,
          totalSessions: sessions.length,
          totalEvents: instEvents.length,
          sessionsA: sA.length,
          sessionsB: sB.length,
          ctrA: sA.length > 0 ? Number(((ctaA / sA.length) * 100).toFixed(1)) : 0,
          ctrB: sB.length > 0 ? Number(((ctaB / sB.length) * 100).toFixed(1)) : 0,
        },
      };
    });
    res.json({ instances: enriched });
  });

  // Create new test instance
  app.post('/api/instances', (req, res) => {
    try {
      const { name, experimentMode, defaultLanguage, voiceScript } = req.body as Partial<TestInstance>;
      const instances = readInstances();
      const slug = (name || 'test')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 18);
      const id = `${slug || 'study'}-${Date.now().toString(36).slice(-4)}`;

      const created: TestInstance = {
        id,
        name: (name || `Test Study ${instances.length + 1}`).trim(),
        experimentMode:
          experimentMode === 'a' || experimentMode === 'b' ? experimentMode : 'ab',
        defaultLanguage: defaultLanguage || 'en',
        createdAt: new Date().toISOString(),
        voiceScript:
          (voiceScript || '').trim() ||
          "Namaste! I'm Saathi, your everyday school companion. Tap Get Started to explore teaching ideas and classroom plans.",
      };

      instances.unshift(created);
      writeInstances(instances);
      res.status(201).json({ instance: { ...created, hasCustomAudio: false } });
    } catch (err) {
      res.status(500).json({ error: 'Failed to create instance', detail: String(err) });
    }
  });

  // Update instance settings (e.g. voiceScript, experimentMode, name)
  app.patch('/api/instances/:id', (req, res) => {
    const { id } = req.params;
    const { name, experimentMode, defaultLanguage, voiceScript } =
      req.body as Partial<TestInstance>;
    const instances = readInstances();
    const idx = instances.findIndex((i) => i.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Instance not found' });
      return;
    }

    const updated: TestInstance = {
      ...instances[idx],
      ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}),
      ...(experimentMode === 'ab' || experimentMode === 'a' || experimentMode === 'b'
        ? { experimentMode }
        : {}),
      ...(typeof defaultLanguage === 'string' ? { defaultLanguage } : {}),
      ...(typeof voiceScript === 'string' ? { voiceScript } : {}),
    };
    instances[idx] = updated;
    writeInstances(instances);
    res.json({
      instance: {
        ...updated,
        hasCustomAudio: Boolean(updated.audioStorageFile),
      },
    });
  });

  // Upload custom Variant B audio file (base64 JSON)
  app.post('/api/instances/:id/audio', (req, res) => {
    try {
      const { id } = req.params;
      const { fileName, mimeType, base64Data } = req.body as {
        fileName?: string;
        mimeType?: string;
        base64Data?: string;
      };
      if (!base64Data) {
        res.status(400).json({ error: 'base64Data is required' });
        return;
      }

      const instances = readInstances();
      const idx = instances.findIndex((i) => i.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Instance not found' });
        return;
      }

      ensureDirs();
      const cleanBase64 = base64Data.includes(',')
        ? base64Data.split(',')[1]
        : base64Data;
      const buffer = Buffer.from(cleanBase64, 'base64');
      const ext = path.extname(fileName || '') || '.mp3';
      const storageFile = `${id}-${Date.now()}${ext}`;
      const fullPath = path.join(AUDIO_DIR, storageFile);

      // Remove old audio file if present
      if (instances[idx].audioStorageFile) {
        const prevPath = path.join(AUDIO_DIR, instances[idx].audioStorageFile!);
        if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
      }

      fs.writeFileSync(fullPath, buffer);
      instances[idx].audioFileName = fileName || `voice${ext}`;
      instances[idx].audioMimeType = mimeType || 'audio/mpeg';
      instances[idx].audioStorageFile = storageFile;
      writeInstances(instances);

      res.json({
        ok: true,
        audioFileName: instances[idx].audioFileName,
        audioUrl: `/api/instances/${id}/audio?v=${Date.now()}`,
      });
    } catch (err) {
      res.status(500).json({ error: 'Audio upload failed', detail: String(err) });
    }
  });

  // Remove custom Variant B audio file
  app.delete('/api/instances/:id/audio', (req, res) => {
    const { id } = req.params;
    const instances = readInstances();
    const idx = instances.findIndex((i) => i.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Instance not found' });
      return;
    }
    if (instances[idx].audioStorageFile) {
      const prevPath = path.join(AUDIO_DIR, instances[idx].audioStorageFile!);
      if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
    }
    delete instances[idx].audioStorageFile;
    delete instances[idx].audioFileName;
    delete instances[idx].audioMimeType;
    writeInstances(instances);
    res.json({ ok: true });
  });

  // Stream uploaded audio file for Variant B
  app.get('/api/instances/:id/audio', (req, res) => {
    const { id } = req.params;
    const instances = readInstances();
    const inst = instances.find((i) => i.id === id);
    if (!inst || !inst.audioStorageFile) {
      res.status(404).json({ error: 'Audio not found' });
      return;
    }
    const filePath = path.join(AUDIO_DIR, inst.audioStorageFile);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Audio file missing' });
      return;
    }
    res.setHeader('Content-Type', inst.audioMimeType || 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-cache');
    fs.createReadStream(filePath).pipe(res);
  });

  // Public shared link resolver (strictly returns ONLY app config, zero telemetry/admin data)
  app.get('/api/instances/:id/resolve', (req, res) => {
    const { id } = req.params;
    const requestedVariant = String(req.query.v || '').toUpperCase();
    const visitorId = String(req.query.vid || '');
    const instances = readInstances();
    const inst = instances.find((i) => i.id === id) || instances[0];

    let assignedVariant: VariantType = 'A';
    if (inst.experimentMode === 'a') {
      assignedVariant = 'A';
    } else if (inst.experimentMode === 'b') {
      assignedVariant = 'B';
    } else if (requestedVariant === 'A' || requestedVariant === 'B') {
      assignedVariant = requestedVariant;
    } else if (visitorId) {
      // Deterministic sticky 50/50 bucket per visitorId + instanceId
      let hash = 0;
      const key = `${inst.id}:${visitorId}`;
      for (let i = 0; i < key.length; i++) {
        hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
      }
      assignedVariant = hash % 2 === 0 ? 'A' : 'B';
    } else {
      assignedVariant = Math.random() < 0.5 ? 'A' : 'B';
    }

    res.json({
      id: inst.id,
      variant: assignedVariant,
      defaultLanguage: inst.defaultLanguage,
      hasCustomAudio: Boolean(inst.audioStorageFile),
      audioUrl: inst.audioStorageFile ? `/api/instances/${inst.id}/audio` : null,
      voiceScript: inst.voiceScript || '',
    });
  });

  // Live Google Translate endpoint
  app.post('/api/translate', async (req, res) => {
    try {
      const { targetLang, texts } = req.body as {
        targetLang?: string;
        texts?: Record<string, string>;
      };

      if (!targetLang || !texts || typeof texts !== 'object') {
        res.status(400).json({ error: 'targetLang and texts object are required' });
        return;
      }

      if (targetLang === 'en') {
        res.json({ targetLang, translations: texts, engine: 'source' });
        return;
      }

      const entries = Object.entries(texts);
      const translatedEntries = await Promise.all(
        entries.map(async ([key, value]) => {
          try {
            const translated = await translateViaGoogle(String(value), targetLang);
            return [key, translated] as const;
          } catch {
            return [key, String(value)] as const;
          }
        })
      );

      res.json({
        targetLang,
        translations: Object.fromEntries(translatedEntries),
        engine: 'google-translate',
      });
    } catch (err) {
      res.status(500).json({ error: 'Translation failed', detail: String(err) });
    }
  });

  // Record real Hero telemetry event (starts from 0, persisted & pushed via SSE)
  app.post('/api/telemetry/event', (req, res) => {
    try {
      const body = req.body as Partial<TelemetryEventRecord>;
      if (!body.sessionId || !body.type) {
        res.status(400).json({ error: 'sessionId and type are required' });
        return;
      }

      const instances = readInstances();
      const targetInstanceId =
        body.instanceId && instances.some((i) => i.id === body.instanceId)
          ? body.instanceId
          : instances[0].id;

      const record: TelemetryEventRecord = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        instanceId: targetInstanceId,
        variant: body.variant === 'B' ? 'B' : 'A',
        visitorId: String(body.visitorId || body.sessionId),
        sessionId: String(body.sessionId),
        timestamp: body.timestamp || new Date().toISOString(),
        type: body.type,
        language: body.language || 'en',
        targetZone: body.targetZone || 'hero_screen',
        xPct: typeof body.xPct === 'number' ? Number(body.xPct.toFixed(1)) : undefined,
        yPct: typeof body.yPct === 'number' ? Number(body.yPct.toFixed(1)) : undefined,
        isRageClick: Boolean(body.isRageClick),
        scrollPct: typeof body.scrollPct === 'number' ? Math.round(body.scrollPct) : undefined,
        cardsReached: typeof body.cardsReached === 'number' ? body.cardsReached : undefined,
        audioPct: typeof body.audioPct === 'number' ? Math.round(body.audioPct) : undefined,
        dwellMs: typeof body.dwellMs === 'number' ? Math.round(body.dwellMs) : undefined,
        fromLang: body.fromLang,
        toLang: body.toLang,
        deviceType: body.deviceType || 'mobile',
        meta: body.meta,
      };

      const existing = readEvents();
      existing.push(record);
      writeEvents(existing);
      notifyTelemetrySubscribers(record);

      res.status(201).json({ ok: true, event: record });
    } catch (err) {
      res.status(500).json({ error: 'Failed to store telemetry event', detail: String(err) });
    }
  });

  // Aggregated PM Telemetry & A/B Comparison Dashboard endpoint
  app.get('/api/telemetry/dashboard', (req, res) => {
    const instances = readInstances();
    const requestedInstanceId = String(req.query.instanceId || instances[0].id);
    const instance =
      instances.find((i) => i.id === requestedInstanceId) || instances[0];
    const variantFilter = String(req.query.variant || 'all');
    const langFilter = String(req.query.lang || 'all');

    const allEvents = readEvents();
    const instanceEvents = allEvents.filter((e) => e.instanceId === instance.id);
    const payload = buildDashboardPayload(
      instance,
      instanceEvents,
      variantFilter,
      langFilter
    );

    res.json({
      generatedAt: new Date().toISOString(),
      ...payload,
    });
  });

  // Reset telemetry events for a specific instance back to 0
  app.post('/api/telemetry/reset', (req, res) => {
    const { instanceId } = (req.body || {}) as { instanceId?: string };
    const existing = readEvents();
    const remaining = instanceId
      ? existing.filter((e) => e.instanceId !== instanceId)
      : [];
    writeEvents(remaining);
    notifyResetSubscribers(instanceId || 'all');
    res.json({ ok: true, instanceId: instanceId || 'all' });
  });

  // Speech-to-text transcription endpoint using Gemini
  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm', language = 'en' } = req.body as {
        audioBase64?: string;
        mimeType?: string;
        language?: string;
      };

      if (!audioBase64 || typeof audioBase64 !== 'string') {
        res.status(400).json({ error: 'audioBase64 is required' });
        return;
      }

      const cleanBase64 = audioBase64.includes(',')
        ? audioBase64.split(',')[1].trim()
        : audioBase64.trim();

      if (!cleanBase64) {
        res.status(400).json({ error: 'Empty audio payload' });
        return;
      }

      const cleanMimeType = mimeType.split(';')[0].trim() || 'audio/webm';
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.json({ transcript: '', engine: 'unavailable' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const audioPart = {
        inlineData: {
          mimeType: cleanMimeType,
          data: cleanBase64,
        },
      };

      const promptPart = {
        text: `Transcribe the spoken speech from this audio accurately into natural text (language code hint: ${language}). Return ONLY the exact spoken words with natural punctuation. If there is only silence or background noise with no speech, return an empty string.`,
      };

      let transcript = '';
      let engine = 'gemini-3.5-transcribe';

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: { parts: [audioPart, promptPart] },
        });
        transcript = (response.text || '').trim();
      } catch {
        try {
          engine = 'gemini-4-hydrogen';
          const fallbackResp = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: { parts: [audioPart, promptPart] },
          });
          transcript = (fallbackResp.text || '').trim();
        } catch (err) {
          res.json({ transcript: '', engine: 'error', detail: String(err) });
          return;
        }
      }

      res.json({ transcript, engine });
    } catch (err) {
      res.status(500).json({ error: 'Transcription failed', detail: String(err) });
    }
  });

  // Saathi PRD-grounded conversational endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const {
        message,
        history = [],
        language = 'en',
        userContext,
        attachment,
      } = req.body as {
        message?: string;
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
        language?: string;
        userContext?: { name?: string; role?: string; state?: string };
        attachment?: {
          name: string;
          mimeType: string;
          textPreview?: string;
          base64Data?: string;
        };
      };

      const rawMsg = (message || '').trim();
      const userMsg =
        rawMsg ||
        (attachment ? `Please review the attached file "${attachment.name}" and help me with it.` : '');

      if (!userMsg) {
        res.status(400).json({ error: 'message is required' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
        try {
          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              },
            },
          });

          const systemInstruction = `You are Saathi, an intelligent AI school improvement companion for Indian teachers, Headmasters/Principals, CRCs, and BEOs.
Follow these strict PRD rules:
1. Respond in language code "${language}" (or match the user's mixed regional style naturally).
2. Intent-driven routing:
   - If the user asks a knowledge question (e.g. foundational literacy, NIPUN Bharat, pedagogy), give a clear 3-4 sentence explanation + 2-3 bullet insights, cite a realistic education framework source, and end by inviting them to explore deeper or build an improvement plan.
   - If the user shares a school/classroom challenge or asks to build a plan (e.g. reading corner, peer learning, assembly, attendance, mid-day meal), act as a supportive colleague: ask 1-2 crisp Socratic clarifying questions (max 3 total across the conversation) OR if enough context is given, propose a clear Goal and 3 SMART 30-day objective options with low-lift steps requiring zero extra budget.
3. Keep responses concise, warm, mobile-friendly, and suggestive rather than directive.
4. Always use "improvement plan" (never "action plan").
${userContext?.role || userContext?.state ? `User context: Role=${userContext.role || 'Educator'}, State=${userContext.state || 'India'}.` : ''}
Return plain text with crisp formatting, AND always end with 2-3 short, tappable quick-reply chips (2-5 words each) on a final line prefixed by "CHIPS:" separated by "|".`;

          const convoLines = [
            ...history.slice(-8).map((h) => `${h.role === 'user' ? 'User' : 'Saathi'}: ${h.text}`),
            attachment?.textPreview
              ? `Attached document (${attachment.name}):\n${attachment.textPreview.slice(0, 4000)}`
              : attachment
                ? `Attached file: ${attachment.name} (${attachment.mimeType})`
                : '',
            `User: ${userMsg}`,
          ]
            .filter(Boolean)
            .join('\n\n');

          const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> =
            [];
          if (
            attachment?.base64Data &&
            (attachment.mimeType.startsWith('image/') ||
              attachment.mimeType === 'application/pdf')
          ) {
            const cleanAttachmentBase64 = attachment.base64Data.includes(',')
              ? attachment.base64Data.split(',')[1]
              : attachment.base64Data;
            parts.push({
              inlineData: {
                mimeType: attachment.mimeType,
                data: cleanAttachmentBase64,
              },
            });
          }
          parts.push({ text: convoLines });

          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: { parts },
            config: {
              systemInstruction,
            },
          });

          const rawText = (response.text || '').trim();
          if (rawText) {
            const chipMatch = rawText.match(/\nCHIPS:\s*(.+)$/i);
            const replyText = chipMatch
              ? rawText.slice(0, chipMatch.index).trim()
              : rawText;
            const chips = chipMatch
              ? chipMatch[1]
                  .split('|')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 3)
              : [];

            res.json({
              reply: replyText,
              chips,
              source: 'Saathi Knowledge Repository',
            });
            return;
          }
        } catch {
          // Fall through to structured PRD fallback below
        }
      }

      // Deterministic PRD-grounded fallback when GEMINI_API_KEY is not configured
      const lower = userMsg.toLowerCase();
      let reply = '';
      let chips: string[] = [];
      let source = '';

      if (attachment && !rawMsg) {
        reply = `I've received "${attachment.name}". Would you like me to summarize the key takeaways for your staff, or turn this document into a 30-day school improvement plan?`;
        source = `Attached Document · ${attachment.name}`;
        chips = ['Summarize key takeaways', 'Build a 30-day improvement plan', 'Extract classroom steps'];
      } else if (lower.includes('literacy') || lower.includes('fln') || lower.includes('nipun')) {
        reply =
          'Foundational literacy refers to the core reading and numeracy skills children build in Grades 1–3 to learn independently in later grades. It centers on three pillars: oral language development, phonological awareness, and print concepts.\n\n• Assess skills termly through simple 2-minute reading checks\n• Use small targeted reading circles for students who need extra support\n\nWould you like to turn this into a 30-day improvement plan for your school?';
        source = 'NIPUN Bharat Framework — Implementation Guide';
        chips = ['Yes, build a 30-day plan', 'Share Grade 2 reading activities'];
      } else if (lower.includes('start a student reading corner')) {
        reply =
          "I'd like to understand what you're looking to do here. Are you asking for tips and ideas on how to set up a reading corner — or are you describing a challenge you're currently facing with student reading or engagement that you want to build a plan around?";
        source = 'FLN Classroom Setup Toolkit';
        chips = ['Setup a reading corner', 'Describe my challenge', 'Create a reading plan'];
      } else if (lower.includes('reading corner') || lower.includes('reading plan')) {
        reply =
          'A Student Reading Corner is a great low-lift way to build daily reading habits without extra budget. Even with limited space, wall book pockets or a floor mat basket work well. Which grades will use this corner, and how many storybooks do you currently have?';
        source = 'FLN Classroom Setup Toolkit';
        chips = ['Grades 1–3, small room', 'Grades 4–5, few books', 'Draft 30-day plan'];
      } else if (lower.includes('peer') || lower.includes('teacher')) {
        reply =
          'Peer learning circles help teachers share practical classroom strategies in 20 minutes without external training. To tailor your improvement plan: is this for all teachers in your school or a specific subject/grade team?';
        source = 'School Leadership & Peer Practice Guide';
        chips = ['All teachers (weekly 20-min circle)', '2–3 Math & Language teachers', 'Need a 2-week starter plan'];
      } else if (lower.includes('assembly')) {
        reply =
          'Morning assemblies set the energy for the whole school day and can boost attendance and student voice in just 15 minutes. What would you like to focus on most — student-led participation, reading/news sharing, or punctuality?';
        source = 'Joyful School Routine Handbook';
        chips = ['Student-led participation', 'Attendance & punctuality', 'Reading & word-of-the-day'];
      } else if (lower.includes('grade 8') || lower.includes('attendance') || lower.includes('back to school')) {
        reply =
          'Bringing irregular or absent students back starts with supportive family outreach rather than formal warnings. Have your teachers been able to speak with any of these families yet, or is the drop linked to local work or transport?';
        source = 'Attendance Recovery Strategies — Govt Schools, 2023';
        chips = ['No parent outreach yet', 'Seasonal work / family pressure', 'Help me draft a 30-day plan'];
      } else {
        reply =
          'Got it — let’s turn this into a clear, practical improvement plan. Could you share which grade levels or teachers are involved, and whether you’ve tried anything for this yet?';
        source = 'Saathi School Improvement Framework';
        chips = ['Primary grades (1–5)', 'Upper primary (6–8)', 'Whole school staff'];
      }

      if (language !== 'en') {
        try {
          reply = await translateViaGoogle(reply, language);
          chips = await Promise.all(chips.map((c) => translateViaGoogle(c, language)));
        } catch {
          // Keep base text on translation failure
        }
      }

      res.json({ reply, chips, source });
    } catch (err) {
      res.status(500).json({ error: 'Chat failed', detail: String(err) });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saathi A/B & Telemetry Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
