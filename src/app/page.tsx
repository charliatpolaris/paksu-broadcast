'use client';

import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import PanitiaView from '../components/PanitiaView';
import DashboardView from '../components/DashboardView';
import RecipientsView from '../components/RecipientsView';
import TemplateView from '../components/TemplateView';
import TutorialView from '../components/TutorialView';
import SignInModal from '../components/SignInModal';
import FlyerModal from '../components/FlyerModal';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'panitia' | 'recipients' | 'templates' | 'tutorial'>('dashboard');
  const [signedInPanitia, setSignedInPanitia] = useState<any>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isFlyerOpen, setIsFlyerOpen] = useState(false);

  // Restore saved sign-in or guest mode from localStorage
  useEffect(() => {
    try {
      const savedGuest = localStorage.getItem('paksu_is_guest');
      if (savedGuest === 'true') {
        setIsGuest(true);
        return;
      }
      const saved = localStorage.getItem('paksu_signed_in_panitia');
      if (saved) {
        const parsed = JSON.parse(saved);
        setSignedInPanitia(parsed);
      }
    } catch (e) {
      console.error('Error loading saved sign in', e);
    }
  }, []);

  const handleSignIn = (panitia: any) => {
    setIsGuest(false);
    setSignedInPanitia(panitia);
    try {
      localStorage.removeItem('paksu_is_guest');
      localStorage.setItem('paksu_signed_in_panitia', JSON.stringify(panitia));
    } catch (e) {
      console.error(e);
    }
    setActiveTab('panitia');
  };

  const handleGuestSignIn = () => {
    setSignedInPanitia(null);
    setIsGuest(true);
    try {
      localStorage.removeItem('paksu_signed_in_panitia');
      localStorage.setItem('paksu_is_guest', 'true');
    } catch (e) {
      console.error(e);
    }
    setIsSignInOpen(false);
    if (activeTab === 'panitia') {
      setActiveTab('dashboard');
    }
  };

  const handleSignOut = () => {
    setSignedInPanitia(null);
    setIsGuest(false);
    try {
      localStorage.removeItem('paksu_signed_in_panitia');
      localStorage.removeItem('paksu_is_guest');
    } catch (e) {
      console.error(e);
    }
    if (activeTab === 'panitia') {
      setActiveTab('dashboard');
    }
  };

  const handleSelectPanitiaFromDashboard = (panitia: any) => {
    if (isGuest) return;
    if (signedInPanitia && signedInPanitia.id === panitia.id) {
      setActiveTab('panitia');
    } else if (!signedInPanitia) {
      setIsSignInOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'panitia' && isGuest) {
            setActiveTab('dashboard');
          } else if (tab === 'panitia' && !signedInPanitia) {
            setIsSignInOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        signedInPanitia={signedInPanitia}
        isGuest={isGuest}
        onOpenSignIn={() => setIsSignInOpen(true)}
        onSignOut={handleSignOut}
        onOpenFlyer={() => setIsFlyerOpen(true)}
      />

      {/* Main View - Persistent Mounting for 0ms Smooth Tab Switching */}
      <main className="flex-1 pb-24 md:pb-16">
        <div className={activeTab === 'dashboard' ? 'block animate-fade-in' : 'hidden'}>
          <DashboardView
            signedInPanitia={signedInPanitia}
            isGuest={isGuest}
            onSelectPanitia={handleSelectPanitiaFromDashboard}
            onOpenFlyer={() => setIsFlyerOpen(true)}
          />
        </div>

        {!isGuest && (
          <div className={activeTab === 'panitia' ? 'block animate-fade-in' : 'hidden'}>
            <PanitiaView
              signedInPanitia={signedInPanitia}
              onOpenSignIn={() => setIsSignInOpen(true)}
              onOpenFlyer={() => setIsFlyerOpen(true)}
            />
          </div>
        )}

        <div className={activeTab === 'recipients' ? 'block animate-fade-in' : 'hidden'}>
          <RecipientsView
            signedInPanitia={signedInPanitia}
            isGuest={isGuest}
            onOpenSignIn={() => setIsSignInOpen(true)}
          />
        </div>

        <div className={activeTab === 'templates' ? 'block animate-fade-in' : 'hidden'}>
          <TemplateView isGuest={isGuest} />
        </div>

        <div className={activeTab === 'tutorial' ? 'block animate-fade-in' : 'hidden'}>
          <TutorialView
            onGoToPanitia={() => {
              if (isGuest) return;
              if (!signedInPanitia) {
                setIsSignInOpen(true);
              } else {
                setActiveTab('panitia');
              }
            }}
            onOpenSignIn={() => setIsSignInOpen(true)}
            signedInPanitia={signedInPanitia}
            isGuest={isGuest}
          />
        </div>
      </main>

      {/* Sign In Modal */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onSignIn={handleSignIn}
        onGuestSignIn={handleGuestSignIn}
      />

      {/* Flyer Modal */}
      <FlyerModal isOpen={isFlyerOpen} onClose={() => setIsFlyerOpen(false)} />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 mb-14 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-slate-600">
            <span className="font-semibold">Yayasan PAKSU</span>
            <span>•</span>
            <span>Ibadah Natal Keluarga Besar 12 Desember 2026 (Gedung Seminar AB UKI)</span>
          </div>

          <div className="flex items-center gap-4 text-slate-500">
            <span>Tema: <em>"CHRIST'S AMBASSADOR"</em></span>
            <a
              href="https://paksu.info"
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 hover:underline font-semibold"
            >
              paksu.info
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
