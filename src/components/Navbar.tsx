import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, ArrowRight, Menu, X, BarChart3, Sparkles } from 'lucide-react';
import { analytics } from '../utils/analytics';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleGetNow = (location: string) => {
    analytics.trackClickGetNow(location);
    navigate('/plans');
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-midnight-950/80 border-b border-gold-600/15 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-gold-500/20 to-midnight-800 border border-gold-500/40 flex items-center justify-center shadow-gold-glow group-hover:border-gold-400 transition-colors">
              <Eye className="w-5 h-5 text-gold-400 group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-gold-400 animate-ping opacity-75" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-white">
                  Virtuo<span className="text-gold-400">Host</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-400 border border-gold-500/20">
                  XR Suite
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium tracking-tight truncate max-w-[170px] sm:max-w-none">
                Mixed Reality for Hospitality Excellence
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <a
              href="/#method"
              className="text-slate-300 hover:text-gold-300 transition-colors flex items-center gap-1.5"
            >
              <span>Cycle 4 Étapes</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500/60"></span>
            </a>
            <a
              href="/#use-cases"
              className="text-slate-300 hover:text-gold-300 transition-colors"
            >
              Cas d'Usage
            </a>
            <a
              href="/#roi"
              className="text-slate-300 hover:text-gold-300 transition-colors"
            >
              ROI & Bénéfices
            </a>
            <Link
              to="/plans"
              className="text-slate-300 hover:text-gold-300 transition-colors"
            >
              Offres & Équipements
            </Link>
          </nav>

          {/* Action CTAs & Stats Link */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/stats"
              title="Console Debug / Stats de conversion en direct"
              className="p-2 text-slate-400 hover:text-gold-400 rounded-lg hover:bg-midnight-800/60 border border-transparent hover:border-gold-500/20 transition-all flex items-center gap-1.5 text-xs font-mono"
            >
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span className="hidden lg:inline text-slate-400">Live Funnel</span>
            </Link>

            <button
              onClick={() => handleGetNow('navbar')}
              className="btn-gold px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 group cursor-pointer"
            >
              <span>Get Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/stats"
              className="p-2 text-slate-400 hover:text-gold-400"
              title="Stats"
            >
              <BarChart3 className="w-5 h-5 text-emerald-400" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-midnight-800/80"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-gold-500/20 bg-midnight-950/95 backdrop-blur-2xl px-6 py-6 space-y-4 animate-in slide-in-from-top duration-200">
          <div className="flex flex-col space-y-3 text-base">
            <a
              href="/#method"
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-200 hover:text-gold-300 py-1"
            >
              Cycle en 4 Étapes (Prepare, Rehearse, Perform, Review)
            </a>
            <a
              href="/#use-cases"
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-200 hover:text-gold-300 py-1"
            >
              Cas d'Usage Réalité Mixte
            </a>
            <a
              href="/#roi"
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-200 hover:text-gold-300 py-1"
            >
              Impact Écoles Hôtelières
            </a>
            <Link
              to="/plans"
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-200 hover:text-gold-300 py-1"
            >
              Consulter les Offres & Tarifs
            </Link>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleGetNow('mobile_menu');
              }}
              className="btn-gold w-full py-3 rounded-lg text-center font-bold flex items-center justify-center gap-2"
            >
              <span>Get Now - Accès Pilote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span>Compatible Apple Vision Pro & Meta Quest 3/Pro Glasses</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
