import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PlansPage } from './pages/PlansPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { StatsPage } from './pages/StatsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { analytics } from './utils/analytics';
import { LanguageProvider } from './contexts/LanguageContext';

// Automatically scroll to top AND fire pageview on route change (with StrictMode deduplication)
function ScrollToTop() {
  const location = useLocation();
  const fullPath = location.pathname + location.search;
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (lastTrackedRef.current !== fullPath) {
      lastTrackedRef.current = fullPath;
      analytics.trackPageView(fullPath);
    }
  }, [fullPath]);

  return null;
}

export function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen bg-midnight-950 font-sans selection:bg-gold-500/30 selection:text-white">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/plans" element={<PlansPage />} />
              <Route path="/coming-soon" element={<ComingSoonPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/stats" element={<StatsPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
