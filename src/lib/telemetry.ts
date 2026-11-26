export type VariantType = 'A' | 'B';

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

export interface TelemetryPayload {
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

const VISITOR_KEY = 'saathi_hero_visitor_id';
const SESSION_KEY_PREFIX = 'saathi_hero_session_';

export function getVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const generated = `usr-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    window.localStorage.setItem(VISITOR_KEY, generated);
    return generated;
  } catch {
    return `usr-${Date.now().toString(36)}`;
  }
}

export function getHeroSessionId(instanceId: string, variant: VariantType): string {
  const key = `${SESSION_KEY_PREFIX}${instanceId}_${variant}`;
  try {
    const existing = window.sessionStorage.getItem(key);
    if (existing) return existing;
    const generated = `ses-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    window.sessionStorage.setItem(key, generated);
    return generated;
  } catch {
    return `ses-${Date.now().toString(36)}`;
  }
}

export function detectDeviceType(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'mobile';
  return window.innerWidth < 640 ? 'mobile' : 'desktop';
}

export function trackHeroEvent(
  partial: Omit<TelemetryPayload, 'visitorId' | 'sessionId' | 'timestamp' | 'deviceType'>,
  useBeacon = false
) {
  const payload: TelemetryPayload = {
    ...partial,
    visitorId: getVisitorId(),
    sessionId: getHeroSessionId(partial.instanceId, partial.variant),
    timestamp: new Date().toISOString(),
    deviceType: detectDeviceType(),
  };

  const json = JSON.stringify(payload);

  if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const sent = navigator.sendBeacon('/api/telemetry/event', blob);
      if (sent) return;
    } catch {
      // Fallback to fetch with keepalive
    }
  }

  fetch('/api/telemetry/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: json,
    keepalive: true,
  }).catch(() => {
    // Non-blocking telemetry failure guard
  });
}

export interface RecentTap {
  x: number;
  y: number;
  ts: number;
}

export function checkIsRageClick(
  recentTaps: RecentTap[],
  clientX: number,
  clientY: number
): { isRage: boolean; updatedTaps: RecentTap[] } {
  const now = Date.now();
  const windowTaps = recentTaps.filter(
    (t) =>
      now - t.ts <= 1500 &&
      Math.hypot(t.x - clientX, t.y - clientY) <= 44
  );
  const updatedTaps = [...windowTaps, { x: clientX, y: clientY, ts: now }];
  return {
    isRage: updatedTaps.length >= 3,
    updatedTaps,
  };
}
