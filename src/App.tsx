import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BarChart3, Mic, Smartphone } from 'lucide-react';
import {
  fetchGoogleTranslatedPack,
  LANGUAGE_PACKS,
  LanguageCode,
  LanguagePack,
} from './data/saathiContent';
import { getVisitorId, VariantType } from './lib/telemetry';
import { HeroScreen } from './components/HeroScreen';
import { HomeScreen } from './components/HomeScreen';
import { InstanceSummary, TelemetryDashboard } from './components/TelemetryDashboard';

type AdminMode = 'hero' | 'telemetry';

interface ResolvedConfig {
  id: string;
  variant: VariantType;
  defaultLanguage: string;
  hasCustomAudio: boolean;
  audioUrl: string | null;
  voiceScript: string;
}

function getTestParams() {
  if (typeof window === 'undefined') {
    return { testId: null as string | null, forcedVariant: null as VariantType | null };
  }
  const params = new URLSearchParams(window.location.search);
  const testId = params.get('test');
  const vParam = params.get('v')?.toUpperCase();
  const forcedVariant: VariantType | null =
    vParam === 'A' || vParam === 'B' ? vParam : null;
  return { testId, forcedVariant };
}

export default function App() {
  const [{ testId, forcedVariant }] = useState(() => getTestParams());
  const isSharedParticipantMode = Boolean(testId);

  const latestLanguageRef = useRef<LanguageCode>('en');
  const [activePack, setActivePack] = useState<LanguagePack>(LANGUAGE_PACKS.en);

  // Shared link resolved config
  const [resolvedTest, setResolvedTest] = useState<ResolvedConfig | null>(null);
  const [resolvingTest, setResolvingTest] = useState<boolean>(isSharedParticipantMode);

  // Admin state (only used when NOT in shared ?test= participant mode)
  const [adminMode, setAdminMode] = useState<AdminMode>(() => {
    if (
      !isSharedParticipantMode &&
      typeof window !== 'undefined' &&
      window.location.hash === '#telemetry'
    ) {
      return 'telemetry';
    }
    return 'hero';
  });
  const [adminVariant, setAdminVariant] = useState<VariantType>('B');
  const [screenStep, setScreenStep] = useState<'hero' | 'home'>('hero');
  const [selectedInstanceId, setSelectedInstanceId] = useState<string>('saathi-ab-01');
  const [instances, setInstances] = useState<InstanceSummary[]>([]);

  const applyLanguage = useCallback(async (nextCode: LanguageCode) => {
    latestLanguageRef.current = nextCode;
    const immediatePack = LANGUAGE_PACKS[nextCode] || LANGUAGE_PACKS.en;
    setActivePack(immediatePack);

    if (nextCode !== 'en') {
      const gtPack = await fetchGoogleTranslatedPack(nextCode);
      if (latestLanguageRef.current === nextCode) {
        setActivePack(gtPack);
      }
    }
  }, []);

  const fetchAdminInstances = useCallback(async () => {
    if (isSharedParticipantMode) return;
    try {
      const res = await fetch('/api/instances');
      if (!res.ok) return;
      const json = (await res.json()) as { instances: InstanceSummary[] };
      const list = json.instances || [];
      setInstances(list);
      if (list.length > 0 && !list.some((i) => i.id === selectedInstanceId)) {
        setSelectedInstanceId(list[0].id);
      }
    } catch {
      // Ignore transient error
    }
  }, [isSharedParticipantMode, selectedInstanceId]);

  // Shared Participant Mode: resolve instance & A/B bucket without exposing admin UI
  useEffect(() => {
    if (!testId) return;
    let cancelled = false;
    setResolvingTest(true);
    const vid = getVisitorId();
    const qs = new URLSearchParams({ vid });
    if (forcedVariant) qs.set('v', forcedVariant);

    fetch(`/api/instances/${encodeURIComponent(testId)}/resolve?${qs.toString()}`)
      .then((res) => res.json())
      .then((cfg: ResolvedConfig) => {
        if (cancelled) return;
        setResolvedTest(cfg);
        const defLang = (cfg.defaultLanguage || 'en') as LanguageCode;
        if (LANGUAGE_PACKS[defLang]) {
          applyLanguage(defLang);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setResolvedTest({
          id: testId,
          variant: forcedVariant || 'A',
          defaultLanguage: 'en',
          hasCustomAudio: false,
          audioUrl: null,
          voiceScript: '',
        });
      })
      .finally(() => {
        if (!cancelled) setResolvingTest(false);
      });

    return () => {
      cancelled = true;
    };
  }, [testId, forcedVariant, applyLanguage]);

  // Admin Mode: load instances & listen to hash
  useEffect(() => {
    if (isSharedParticipantMode) return;
    fetchAdminInstances();
    const onHashChange = () => {
      setAdminMode(window.location.hash === '#telemetry' ? 'telemetry' : 'hero');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isSharedParticipantMode, fetchAdminInstances]);

  function switchAdminMode(nextMode: AdminMode) {
    setAdminMode(nextMode);
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        null,
        '',
        nextMode === 'telemetry' ? '#telemetry' : '#hero'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 1. SHARED PARTICIPANT LINK VIEW (ZERO admin or telemetry UI anywhere)
  // ---------------------------------------------------------------------------
  if (isSharedParticipantMode) {
    if (resolvingTest || !resolvedTest) {
      return (
        <div className="flex min-h-dvh w-full items-center justify-center bg-[#F6F6F6]">
          <div className="h-[36px] w-[36px] animate-spin rounded-full border-3 border-[#E5DEF5] border-t-[#6929C4]" />
        </div>
      );
    }

    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-[#F6F6F6] sm:bg-[#EAEAEF] sm:py-4">
        <div className="relative flex min-h-dvh w-full max-w-[412px] flex-col overflow-hidden bg-[#F6F6F6] sm:h-[917px] sm:min-h-0 sm:max-h-[calc(100dvh-32px)] sm:rounded-[34px] sm:shadow-[0_24px_64px_rgba(24,20,38,0.12)] sm:ring-1 sm:ring-black/[0.06]">
          {screenStep === 'home' ? (
            <HomeScreen
              pack={activePack}
              onSelectLanguage={applyLanguage}
              onBackToHero={() => setScreenStep('hero')}
            />
          ) : (
            <HeroScreen
              instanceId={resolvedTest.id}
              variant={resolvedTest.variant}
              pack={activePack}
              audioUrl={resolvedTest.audioUrl}
              customVoiceScript={resolvedTest.voiceScript}
              onSelectLanguage={applyLanguage}
              onGetStarted={() => setScreenStep('home')}
            />
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. ADMIN PM TELEMETRY DASHBOARD VIEW
  // ---------------------------------------------------------------------------
  if (adminMode === 'telemetry') {
    return (
      <TelemetryDashboard
        selectedInstanceId={selectedInstanceId}
        onSelectInstance={(id) => {
          setSelectedInstanceId(id);
          const found = instances.find((i) => i.id === id);
          if (found?.defaultLanguage && LANGUAGE_PACKS[found.defaultLanguage as LanguageCode]) {
            applyLanguage(found.defaultLanguage as LanguageCode);
          }
        }}
        onPreviewVariant={(v) => {
          setAdminVariant(v);
          switchAdminMode('hero');
        }}
        onInstancesUpdated={fetchAdminInstances}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // 3. ADMIN HERO PREVIEW VIEW (External Admin Bar + Pure 412x917 Hero Screen)
  // ---------------------------------------------------------------------------
  const activeInstance = instances.find((i) => i.id === selectedInstanceId);
  const adminAudioUrl = activeInstance?.hasCustomAudio
    ? `/api/instances/${encodeURIComponent(selectedInstanceId)}/audio`
    : null;

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-start bg-[#EAEAEF] px-0 pt-2 pb-4 sm:justify-center sm:px-4 sm:py-4">
      {/* External Admin Controls (Strictly outside the Hero screen frame) */}
      <div className="mb-2.5 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-black/[0.07] bg-white/95 p-1 shadow-xs backdrop-blur-xs">
        <button
          type="button"
          onClick={() => {
            setAdminVariant('A');
            setScreenStep('hero');
          }}
          className={`inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            screenStep === 'hero' && adminVariant === 'A'
              ? 'bg-[#201E22] text-white'
              : 'text-[#55535C] hover:bg-black/[0.04] hover:text-[#201E22]'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Variant A</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAdminVariant('B');
            setScreenStep('hero');
          }}
          className={`inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            screenStep === 'hero' && adminVariant === 'B'
              ? 'bg-[#201E22] text-white'
              : 'text-[#55535C] hover:bg-black/[0.04] hover:text-[#201E22]'
          }`}
        >
          <Mic className="h-3.5 w-3.5" />
          <span>Variant B</span>
        </button>

        <div className="h-4 w-px bg-black/10" />

        <button
          type="button"
          onClick={() => switchAdminMode('telemetry')}
          className="inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#6929C4] transition-colors hover:bg-[#F4EFFE] whitespace-nowrap"
        >
          <BarChart3 className="h-3.5 w-3.5" />
          <span>PM Telemetry &amp; A/B Dashboard</span>
        </button>
      </div>

      {/* Exact 412x917 Hero / Home Screen Frame */}
      <div className="relative flex h-[917px] max-h-[calc(100dvh-70px)] w-full max-w-[412px] flex-col overflow-hidden bg-[#F6F6F6] sm:rounded-[34px] sm:shadow-[0_24px_64px_rgba(24,20,38,0.12)] sm:ring-1 sm:ring-black/[0.06]">
        {screenStep === 'home' ? (
          <HomeScreen
            pack={activePack}
            onSelectLanguage={applyLanguage}
            onBackToHero={() => setScreenStep('hero')}
          />
        ) : (
          <HeroScreen
            instanceId={selectedInstanceId}
            variant={adminVariant}
            pack={activePack}
            audioUrl={adminAudioUrl}
            customVoiceScript={activeInstance?.voiceScript}
            onSelectLanguage={applyLanguage}
            onGetStarted={() => setScreenStep('home')}
          />
        )}
      </div>
    </div>
  );
}
