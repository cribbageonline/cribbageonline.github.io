import { useCallback, useEffect, useState } from 'react';
import { parlorAudio } from './game/audio';
import { applyRouteSeo, parseHashRoute, ROUTE_META, SiteRoute } from './game/seo';
import { loadPreferences, loadStats, resetStats, savePreferences } from './game/storage';
import { PlayerStats, UserPreferences } from './game/types';
import { CribbageGame } from './components/CribbageGame';
import { RulesModal } from './components/RulesModal';
import { SiteFooter, SiteHeader } from './components/SiteChrome';
import { StatsModal } from './components/StatsModal';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';
import { FaqPage } from './components/pages/FaqPage';
import { GlossaryPage } from './components/pages/GlossaryPage';
import { HomePage } from './components/pages/HomePage';
import { HowToPlayPage } from './components/pages/HowToPlayPage';
import { CookiesPage, PrivacyPage, TermsPage } from './components/pages/LegalPages';
import { StrategyPage } from './components/pages/StrategyPage';

export default function App() {
  const [route, setRoute] = useState<SiteRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : 'home'
  );
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [restartNonce, setRestartNonce] = useState(0);

  const [rulesOpen, setRulesOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);

  // Sync audio & local preference persistence
  useEffect(() => {
    parlorAudio.setEnabled(prefs.soundEnabled);
    savePreferences(prefs);
  }, [prefs]);

  // Apply SEO tags dynamically on route changes
  useEffect(() => {
    applyRouteSeo(route);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route]);

  // Keep hash navigation working for browser back/forward buttons
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: SiteRoute) => {
    setRoute(next);
    if (typeof window !== 'undefined') {
      const targetHash = ROUTE_META[next].hash || '#home';
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    }
  }, []);

  const handlePlayNow = useCallback(() => {
    if (route === 'play') {
      setRestartNonce((n) => n + 1);
    } else {
      navigate('play');
    }
  }, [navigate, route]);

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col parlor-felt-bg text-[#f6f1e6]">
      <SiteHeader activeRoute={route} onNavigate={navigate} onPlayNow={handlePlayNow} />

      <main className="flex-1 w-full">
        {route === 'home' && (
          <HomePage stats={stats} onPlayNow={handlePlayNow} onNavigate={navigate} />
        )}

        {route === 'play' && (
          <CribbageGame
            prefs={prefs}
            stats={stats}
            onUpdatePrefs={updatePrefs}
            onStatsChange={setStats}
            onOpenRules={() => setRulesOpen(true)}
            onOpenStats={() => setStatsOpen(true)}
            restartNonce={restartNonce}
          />
        )}

        {route === 'how-to-play' && (
          <HowToPlayPage onPlayNow={handlePlayNow} onNavigate={navigate} />
        )}

        {route === 'strategy' && (
          <StrategyPage onPlayNow={handlePlayNow} onNavigate={navigate} />
        )}

        {route === 'glossary' && <GlossaryPage />}

        {route === 'faq' && <FaqPage onPlayNow={handlePlayNow} onNavigate={navigate} />}

        {route === 'about' && <AboutPage onPlayNow={handlePlayNow} onNavigate={navigate} />}

        {route === 'contact' && <ContactPage onNavigate={navigate} />}

        {route === 'privacy' && <PrivacyPage onNavigate={navigate} />}

        {route === 'terms' && <TermsPage onNavigate={navigate} />}

        {route === 'cookies' && <CookiesPage onNavigate={navigate} />}
      </main>

      <SiteFooter onNavigate={navigate} onPlayNow={handlePlayNow} />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <StatsModal
        open={statsOpen}
        stats={stats}
        onReset={() => setStats(resetStats())}
        onClose={() => setStatsOpen(false)}
      />
    </div>
  );
}
