import React from 'react';
import { useAuth, useUser } from '@clerk/react';
import { useLocation } from 'react-router-dom';

export default function AuthDebug() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const location = useLocation();

  const isConfigured = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

  if (import.meta.env.PROD) {
    return null;
  }

  return (
    <div className="p-6 max-w-lg mx-auto my-12 border rounded-2xl bg-white dark:bg-slate-900 shadow-md space-y-4 text-slate-900 dark:text-slate-100">
      <h1 className="text-xl font-bold border-b pb-2">Development Auth Diagnostic</h1>
      <div className="space-y-2 text-sm font-mono">
        <div className="flex justify-between">
          <span>Clerk Configured:</span>
          <span className={isConfigured ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
            {isConfigured ? 'Yes' : 'No'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Clerk Loaded:</span>
          <span className={isLoaded ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
            {isLoaded ? 'Yes' : 'No'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Signed In:</span>
          <span className={isSignedIn ? 'text-emerald-600 font-bold' : 'text-slate-500'}>
            {isSignedIn ? 'Yes' : 'No'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>User Available:</span>
          <span className={user ? 'text-emerald-600 font-bold' : 'text-slate-500'}>
            {user ? 'Yes' : 'No'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Current Pathname:</span>
          <span>{location.pathname}</span>
        </div>
        <div className="flex justify-between truncate">
          <span>Current Origin:</span>
          <span className="truncate max-w-[200px]">{window.location.origin}</span>
        </div>
        <div className="flex justify-between">
          <span>Environment Mode:</span>
          <span>{import.meta.env.MODE}</span>
        </div>
      </div>
    </div>
  );
}
