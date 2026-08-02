import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SignIn, useUser, useAuth } from '@clerk/react';
import { syncUserWithApp } from '@/lib/userSync';
import { isUserAdmin } from '@/lib/entitlements';
import { Sparkles } from 'lucide-react';
import APP_CONFIG from '@/config/appConfig';

function SignInPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      if (user) {
        syncUserWithApp(user);
      }
      const isAdmin = isUserAdmin(user);
      navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isLoaded, isSignedIn, user, navigate]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Loading authentication module...</p>
        </div>
      </div>
    );
  }

  const isAdmin = isUserAdmin(user);
  const redirectTarget = isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center px-4 py-12">
      {/* Branding Header */}
      <div className="mb-6 text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5" /> {APP_CONFIG.name}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Sign In to Your Workspace
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Access your AI-powered resumes, templates, and career assistant tools.
        </p>
      </div>

      {/* Official Clerk Sign In Component */}
      <div className="w-full flex justify-center">
        <SignIn
          routing="path"
          path="/auth/sign-in"
          signUpUrl="/auth/sign-up"
          fallbackRedirectUrl={redirectTarget}
          signUpFallbackRedirectUrl={redirectTarget}
        />
      </div>
    </div>
  );
}

export default SignInPage;



