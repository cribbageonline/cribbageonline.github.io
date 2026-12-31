import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { GameTable } from './components/GameTable';
import { Header } from './components/Header';
import { RecordModal } from './components/RecordModal';
import { applyRouteSeo, parseCurrentRoute, routeToPath } from './lib/seo';
import {
  loadPreferences,
  loadStats,
  recordMatchOutcome,
  resetStats,
  savePreferences,
} from './lib/storage';
import type { CareerStats, MatchRecord, Preferences, RouteId } from './lib/types';
import { AboutPage } from './pages/AboutPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { CheatSheetPage } from './pages/CheatSheetPage';
import { ContactPage } from './pages/ContactPage';
import { DailyPuzzlePage } from './pages/DailyPuzzlePage';
import { FaqPage } from './pages/FaqPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { HomePage } from './pages/HomePage';
import { HowToPlayPage } from './pages/HowToPlayPage';
import { CookiesPage, PrivacyPage, TermsPage } from './pages/LegalPages';
import { StrategyPage } from './pages/StrategyPage';

export default function App() {
  const [route, setRoute] = useState<RouteId>(() =>
    typeof window !== 'undefined'
      ? parseCurrentRoute(window.location.pathname, window.location.hash)
      : 'home'
  );
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences());
  const [stats, setStats] = useState<CareerStats>(() => loadStats());
  const [recordOpen, setRecordOpen] = useState(false);
  const [restartSignal, setRestartSignal] = useState(0);

  // Sync clean History API routing on back/forward navigation & legacy hash links
  useEffect(() => {
    const sync = () => {
      setRoute(parseCurrentRoute(window.location.pathname, window.location.hash));
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  // Update dynamic SEO meta tags and JSON-LD on every route change
  useEffect(() => {
    applyRouteSeo(route);
  }, [route]);

  const navigate = useCallback((nextRoute: RouteId, opts?: { restart?: boolean }) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const targetPath = routeToPath(nextRoute);
      if (window.location.pathname !== targetPath || window.location.hash) {
        try {
          window.history.pushState({}, '', targetPath);
        } catch {
          window.location.hash = nextRoute;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (opts?.restart) {
      setRestartSignal((s) => s + 1);
    }
  }, []);

  const handleUpdatePreferences = useCallback((next: Preferences) => {
    setPreferences(next);
    savePreferences(next);
  }, []);

  const handleRecordMatch = useCallback(
    (record: MatchRecord, bestCrib: number, bestPegging: number) => {
      setStats((prev) => recordMatchOutcome(prev, record, bestCrib, bestPegging));
    },
    []
  );

  const handleResetStats = useCallback(() => {
    setStats(resetStats());
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {/* Keep live game mounted while browsing rules so an active match is never lost */}
        <div className={route === 'play' ? 'block' : 'hidden'}>
          <GameTable
            isActive={route === 'play' && !recordOpen}
            preferences={preferences}
            stats={stats}
            restartSignal={restartSignal}
            onUpdatePreferences={handleUpdatePreferences}
            onRecordMatch={handleRecordMatch}
            onOpenRecord={() => setRecordOpen(true)}
          />
        </div>

        {route === 'home' && <HomePage onNavigate={navigate} />}
        {route === 'calculator' && <CalculatorPage onNavigate={navigate} />}
        {route === 'daily-puzzle' && <DailyPuzzlePage onNavigate={navigate} />}
        {route === 'cheat-sheet' && <CheatSheetPage onNavigate={navigate} />}
        {route === 'how-to-play' && <HowToPlayPage onNavigate={navigate} />}
        {route === 'strategy' && <StrategyPage onNavigate={navigate} />}
        {route === 'glossary' && <GlossaryPage />}
        {route === 'faq' && <FaqPage onNavigate={navigate} />}
        {route === 'about' && <AboutPage onNavigate={navigate} />}
        {route === 'contact' && <ContactPage />}
        {route === 'privacy' && <PrivacyPage />}
        {route === 'terms' && <TermsPage />}
        {route === 'cookies' && <CookiesPage />}
      </main>

      <Footer onNavigate={navigate} />

      <RecordModal
        open={recordOpen}
        stats={stats}
        onClose={() => setRecordOpen(false)}
        onReset={handleResetStats}
      />
    </div>
  );
}
