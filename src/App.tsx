import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { RoutePath } from './data/studioData';
import { SubmissionSummary, normalizeRoutePath } from './utils/studioLogic';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { CurtainPhase, PageTransitionCurtain } from './components/PageTransitionCurtain';
import { Preloader } from './components/Preloader';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { SubmissionModal } from './components/SubmissionModal';
import { AboutPage } from './pages/AboutPage';
import { AiToolsPage } from './pages/AiToolsPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { ContactPage } from './pages/ContactPage';
import { EventsPage } from './pages/EventsPage';
import { HelpDeskPage } from './pages/HelpDeskPage';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { PricingPage } from './pages/PricingPage';
import { ServicesPage } from './pages/ServicesPage';
import { SubscriptionPackagePage } from './pages/SubscriptionPackagePage';

export default function App() {
  const theme = 'dark' as const;
  const [currentPath, setCurrentPath] = useState<RoutePath>(() =>
    normalizeRoutePath(window.location.pathname)
  );
  const [searchParamsStr, setSearchParamsStr] = useState<string>(() => window.location.search);
  const [skipPreloader] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  });
  const [preloaderDone, setPreloaderDone] = useState(skipPreloader);
  const [activeSubmission, setActiveSubmission] = useState<SubmissionSummary | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>('idle');
  const lenisRef = useRef<Lenis | null>(null);
  const swapTimerRef = useRef<number>(0);
  const exitTimerRef = useRef<number>(0);

  // Enforce Dark Mode only across the application
  useEffect(() => {
    document.documentElement.classList.add('dark');
    try {
      window.localStorage.setItem('grafino-theme', 'dark');
    } catch {
      // ignore storage failure in private contexts
    }
  }, []);

  // Global Lenis smooth inertia scroll synced with requestAnimationFrame
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Smoothly scroll in-page hash links via Lenis
    const handleHashClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash.length <= 1) return;
      const section = document.querySelector<HTMLElement>(hash);
      if (!section) return;
      event.preventDefault();
      lenis.scrollTo(section, { offset: -64 });
    };

    document.addEventListener('click', handleHashClick);

    return () => {
      document.removeEventListener('click', handleHashClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const lockScroll = useCallback((locked: boolean) => {
    if (locked) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
  }, []);

  const scrollToTop = useCallback((immediate = false) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate });
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
    }
  }, []);

  // Listen for browser back/forward history changes
  useEffect(() => {
    const handlePop = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
      setSearchParamsStr(window.location.search);
      scrollToTop(true);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [scrollToTop]);

  // Auto-dismiss transient social link notice
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    return () => {
      window.clearTimeout(swapTimerRef.current);
      window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  const navigate = useCallback(
    (path: RoutePath, query = '') => {
      const nextUrl = `${path}${query}`;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.clearTimeout(swapTimerRef.current);
      window.clearTimeout(exitTimerRef.current);

      if (prefersReduced || path === currentPath) {
        window.history.pushState({}, '', nextUrl);
        setCurrentPath(path);
        setSearchParamsStr(query);
        scrollToTop(true);
        setCurtainPhase('idle');
        return;
      }

      setCurtainPhase('entering');

      swapTimerRef.current = window.setTimeout(() => {
        window.history.pushState({}, '', nextUrl);
        setCurrentPath(path);
        setSearchParamsStr(query);
        scrollToTop(true);
        setCurtainPhase('exiting');

        exitTimerRef.current = window.setTimeout(() => {
          setCurtainPhase('idle');
        }, 185);
      }, 175);
    },
    [currentPath, scrollToTop]
  );

  const handleSocialPlaceholder = useCallback((network: string) => {
    setNotice(
      `${network} profile URL can be set in STUDIO_INFO.socials. Reach us right now via WhatsApp (+92-332-7551182) or email.`
    );
  }, []);

  const queryParams = new URLSearchParams(searchParamsStr);
  const initialTier = queryParams.get('tier') ?? undefined;
  const initialTab = queryParams.get('tab') === 'custom' ? 'custom' : 'subscription';
  const initialService = queryParams.get('service') ?? undefined;
  const initialSubject = queryParams.get('subject') ?? undefined;

  const renderPage = () => {
    switch (currentPath) {
      case '/':
        return (
          <HomePage
            theme={theme}
            ready={preloaderDone}
            onNavigate={navigate}
            onSubmitted={setActiveSubmission}
            onSocialPlaceholderClick={handleSocialPlaceholder}
          />
        );
      case '/services':
        return <ServicesPage onNavigate={navigate} />;
      case '/pricing':
        return <PricingPage onNavigate={navigate} />;
      case '/subscription-package':
        return (
          <SubscriptionPackagePage
            initialTier={initialTier}
            initialTab={initialTab}
            onSubmitted={setActiveSubmission}
          />
        );
      case '/our-ai-tools':
        return <AiToolsPage theme={theme} onNavigate={navigate} />;
      case '/help-desk':
        return <HelpDeskPage onSubmitted={setActiveSubmission} />;
      case '/appointments':
        return (
          <AppointmentsPage
            initialService={initialService}
            onSubmitted={setActiveSubmission}
          />
        );
      case '/events':
        return <EventsPage onSubmitted={setActiveSubmission} onLockScroll={lockScroll} />;
      case '/jobs':
        return <JobsPage onSubmitted={setActiveSubmission} />;
      case '/about-us':
        return <AboutPage onNavigate={navigate} />;
      case '/contact':
        return (
          <ContactPage
            initialSubject={initialSubject}
            onSubmitted={setActiveSubmission}
            onSocialPlaceholderClick={handleSocialPlaceholder}
          />
        );
    }
  };

  return (
    <div
      data-theme={theme}
      data-route={currentPath}
      data-ready={preloaderDone ? 'true' : 'false'}
      className="min-h-[100dvh] bg-[#FAFAFA] text-[#0A0A0A] dark:bg-[#050505] dark:text-white"
    >
      {/* Global Subtle SVG Film Grain Overlay */}
      <div
        aria-hidden="true"
        data-testid="film-grain-overlay"
        className="pointer-events-none fixed inset-0 z-[85] opacity-[0.015] dark:opacity-[0.028]"
      >
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="grafino-film-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#grafino-film-grain)" />
        </svg>
      </div>

      <PageTransitionCurtain phase={curtainPhase} />

      <CustomCursor />

      <Preloader skip={skipPreloader} onComplete={() => setPreloaderDone(true)} />

      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onLockScroll={lockScroll}
      />

      <ScrollProgressRail />

      {/* Direct render inside <main> with zero ancestor CSS transform so position: sticky never breaks */}
      <main className="min-h-[70dvh]">{renderPage()}</main>

      <Footer
        onNavigate={navigate}
        onSocialPlaceholderClick={handleSocialPlaceholder}
        onScrollToTop={() => scrollToTop(false)}
      />

      <SubmissionModal
        submission={activeSubmission}
        onClose={() => setActiveSubmission(null)}
        onLockScroll={lockScroll}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-[#EE7104] bg-[#FFFFFF] dark:bg-[#111111] px-4 py-3 text-xs text-[#0A0A0A] dark:text-white"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
