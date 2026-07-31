import React, { useEffect } from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import { syncUserWithApp } from '@/lib/userSync';
import { Sparkles } from 'lucide-react';

/**
 * AuthGuard Component
 * Wraps protected application routes.
 * 1. Displays a loading spinner while Clerk initializes (!isLoaded).
 * 2. Redirects signed-out users to '/auth/sign-in'.
 * 3. Synchronizes Clerk user profile with local app storage and renders children/Outlet.
 */
export default function AuthGuard({ children }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const location = useLocation();

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      syncUserWithApp(user);
    }
  }, [isLoaded, isSignedIn, user]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="flex flex-col items-center gap-4 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg text-center max-w-sm w-full">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Initializing Session
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verifying authentication state and environment...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/auth/sign-in" state={{ from: location }} replace />;
  }

  return children ? children : <Outlet />;
}
