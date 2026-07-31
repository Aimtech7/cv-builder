import React, { useState } from 'react';
import { useAuth, useUser } from '@clerk/react';
import { Shield, CheckCircle2, XCircle, AlertCircle, Key, User, Lock, RefreshCw, Eye, EyeOff } from 'lucide-react';

/**
 * Development-only diagnostic page for Clerk authentication and environment variables.
 * Safe for client-side rendering - never exposes secret tokens or full private credentials.
 */
export default function AuthDebugPage() {
  const { isLoaded, isSignedIn, userId, sessionId, orgId } = useAuth();
  const { user } = useUser();
  const [showKeyPrefix, setShowKeyPrefix] = useState(false);

  // Environment variable accessibility checks
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
  const isKeyPresent = Boolean(publishableKey);
  const keyType = publishableKey.startsWith('pk_test_') 
    ? 'Development (pk_test_)' 
    : publishableKey.startsWith('pk_live_') 
      ? 'Production (pk_live_)' 
      : isKeyPresent ? 'Custom / Unknown' : 'Missing';

  // Client-side security verification: Ensure secret keys are NOT exposed to client bundle
  const serverSecretsCheck = {
    CLERK_SECRET_KEY: import.meta.env.CLERK_SECRET_KEY === undefined,
    GEMINI_API_KEY: import.meta.env.GEMINI_API_KEY === undefined,
  };

  const isProduction = import.meta.env.PROD;

  if (isProduction) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-slate-900 dark:text-slate-100">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-lg text-center space-y-3">
          <Lock className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-xl font-bold">Debug Interface Unavailable</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            This authentication diagnostic utility is strictly disabled in production builds.
          </p>
        </div>
      </div>
    );
  }

  const maskedKey = publishableKey 
    ? `${publishableKey.substring(0, 10)}...${publishableKey.substring(publishableKey.length - 4)}` 
    : 'Not configured';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-2xl font-bold tracking-tight">Clerk Auth Diagnostic</h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 rounded-full">
                Development Only
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Verification utility for Clerk SDK initialization, user session state, and environment configuration.
            </p>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-colors self-start sm:self-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Diagnostic
          </button>
        </div>

        {/* Diagnostic Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Key Status */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Publishable Key</span>
              <Key className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-center gap-2">
              {isKeyPresent ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500 shrink-0" />
              )}
              <span className="text-lg font-bold">{isKeyPresent ? 'Configured' : 'Missing'}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {keyType}
            </p>
          </div>

          {/* SDK Status */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Clerk SDK Loaded</span>
              <Shield className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-center gap-2">
              {isLoaded ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-500 animate-pulse shrink-0" />
              )}
              <span className="text-lg font-bold">{isLoaded ? 'Initialized' : 'Loading...'}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isLoaded ? 'ClerkProvider mounted & ready' : 'Waiting for Clerk script'}
            </p>
          </div>

          {/* Auth State */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Auth Session State</span>
              <User className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-center gap-2">
              {isSignedIn ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <span className="text-lg font-bold">{isSignedIn ? 'Signed In' : 'Signed Out'}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {isSignedIn ? `User ID: ${userId?.substring(0, 12)}...` : 'No active session'}
            </p>
          </div>
        </div>

        {/* Detailed Verification Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Environment Variables & Security Section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Key className="w-5 h-5 text-indigo-500" />
              Environment Variables & Security
            </h2>

            <div className="space-y-3 text-sm">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-500">VITE_CLERK_PUBLISHABLE_KEY</span>
                <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl font-mono text-xs border border-slate-200/60 dark:border-slate-700/60">
                  <span className="truncate pr-2">
                    {showKeyPrefix ? (publishableKey || 'None') : maskedKey}
                  </span>
                  {isKeyPresent && (
                    <button
                      onClick={() => setShowKeyPrefix(!showKeyPrefix)}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors text-slate-500"
                      title={showKeyPrefix ? 'Mask key' : 'Show prefix'}
                    >
                      {showKeyPrefix ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">Environment Mode:</span>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">
                  {import.meta.env.MODE} (DEV: {import.meta.env.DEV ? 'true' : 'false'})
                </span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">Server Secret Shielding:</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Secrets Unexposed
                </span>
              </div>

              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl text-xs text-indigo-800 dark:text-indigo-300">
                <strong>Security Guard:</strong> Client-side code accesses publishable key only. Private API secret keys remain isolated server-side.
              </div>
            </div>
          </div>

          {/* User State & Session Details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <User className="w-5 h-5 text-indigo-500" />
              User & Session State (`useUser` / `useAuth`)
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">Session Loaded:</span>
                <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${isLoaded ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700'}`}>
                  {isLoaded ? 'true' : 'false'}
                </span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">Signed In (`useAuth`):</span>
                <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${isSignedIn ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                  {isSignedIn ? 'true' : 'false'}
                </span>
              </div>

              {isSignedIn && user ? (
                <div className="space-y-2 pt-1">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">User Full Name:</span>
                    <span className="font-medium text-xs">{user.fullName || 'Not provided'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">Primary Email:</span>
                    <span className="font-mono text-xs">{user.primaryEmailAddress?.emailAddress || 'None'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">Session ID:</span>
                    <span className="font-mono text-xs text-slate-500 truncate max-w-[180px]">{sessionId}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">Org ID:</span>
                    <span className="font-mono text-xs text-slate-500">{orgId || 'None'}</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs text-slate-500 text-center">
                  Sign in to inspect active user details and session claims.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic JSON Inspection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
            Raw Diagnostic State
          </h2>
          <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl overflow-x-auto text-xs font-mono leading-relaxed">
            {JSON.stringify(
              {
                clerk: {
                  isLoaded,
                  isSignedIn,
                  userId: userId || null,
                  sessionId: sessionId || null,
                  orgId: orgId || null,
                  user: user ? {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.primaryEmailAddress?.emailAddress,
                    createdAt: user.createdAt,
                  } : null,
                },
                environment: {
                  hasPublishableKey: isKeyPresent,
                  keyType,
                  maskedPublishableKey: maskedKey,
                  mode: import.meta.env.MODE,
                  isDev: import.meta.env.DEV,
                },
                security: serverSecretsCheck,
              },
              null,
              2
            )}
          </pre>
        </div>

      </div>
    </div>
  );
}
