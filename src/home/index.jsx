import Header from '@/components/custom/Header';
import { Sparkles, Edit, Share2, Shield } from 'lucide-react';
import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import { isUserAdmin } from '@/lib/entitlements';
import APP_CONFIG from '@/config/appConfig';

function Home() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (isSignedIn) {
    const isAdmin = isUserAdmin(user);
    return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section className="flex-1 py-12 px-4 mx-auto max-w-screen-xl text-center lg:py-20 lg:px-12 flex flex-col justify-center items-center">
        
        <div className="inline-flex justify-between items-center py-1 px-3 mb-7 text-xs text-primary bg-primary/10 rounded-full font-semibold gap-2">
          <Sparkles className="h-3.5 w-3.5" /> Next-Gen AI Resume & CV Engine
        </div>

        <h1 className="mb-6 text-4xl font-extrabold tracking-tight leading-none md:text-5xl lg:text-6xl max-w-4xl">
          Build Your Professional Resume <span className="text-primary">With AI</span>
        </h1>

        <p className="mb-8 text-base sm:text-lg font-normal text-slate-600 dark:text-slate-400 max-w-2xl">
          Create, edit, and export tailored CVs in minutes. Powered by modern AI assistance and a secure platform foundation.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 w-full max-w-md">
          <Link
            to="/dashboard"
            className="inline-flex justify-center items-center py-3.5 px-6 text-base font-semibold text-center text-white rounded-xl bg-primary hover:bg-primary/90 shadow-md transition-all"
          >
            Launch Builder Dashboard
          </Link>
          <Link
            to="/auth/sign-in"
            className="inline-flex justify-center items-center py-3.5 px-6 text-base font-semibold text-center text-slate-700 dark:text-slate-200 rounded-xl border border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
          >
            Sign In / Sign Up
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-5xl w-full">
          
          <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">AI Summary Writer</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Generate tailored professional summaries adapted for entry, mid, and senior career levels effortlessly.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Edit className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">Live Interactive Editor</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Real-time side-by-side preview with rich-text experience editing, customizable colors, and skills controls.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Share2 className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">Instant Share & PDF Export</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Generate public sharing links for recruiters or download crisp PDF files directly from your browser.
            </p>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-xs text-slate-500 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex items-center justify-center gap-4 flex-wrap font-medium">
          <Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
          <span>•</span>
          <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          <span>•</span>
          <Link to="/auth/sign-in" className="hover:text-primary transition-colors">Sign In</Link>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Shield className="h-3.5 w-3.5 text-emerald-500" />
          <span>{APP_CONFIG.name} v{APP_CONFIG.version} — Production Ready</span>
        </div>
      </footer>
    </div>
  );
}

export default Home;

