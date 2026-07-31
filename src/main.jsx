import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import SignInPage from './auth/sign-in/index.jsx';
import SignUpPage from './auth/sign-up/index.jsx';
import Home from './home/index.jsx';
import Dashboard from './dashboard/index.jsx';
import EditResume from './dashboard/resume/[resumeId]/edit/index.jsx';
import ViewResume from './my-resume/[resumeId]/view/index.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Settings from './pages/Settings.jsx';
import TemplateGallery from './pages/TemplateGallery.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import NotFound from './pages/NotFound.jsx';
import AuthDebugPage from './pages/debug/auth-debug.jsx';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/auth/sign-in/*',
    element: <SignInPage />,
  },
  {
    path: '/auth/sign-up/*',
    element: <SignUpPage />,
  },
  {
    path: '/dev/auth-debug',
    element: <AuthDebugPage />,
  },
  {
    path: '/pages/debug/auth-debug',
    element: <AuthDebugPage />,
  },
  {
    path: '/debug/auth-debug',
    element: <AuthDebugPage />,
  },
  {
    path: '/onboarding',
    element: <Onboarding />,
  },
  {
    element: <App />,
    children: [
      {
        path: '/dashboard',
        element: <Dashboard />,
      },
      {
        path: '/dashboard/resumes',
        element: <Dashboard />,
      },
      {
        path: '/dashboard/resume/:resumeId/edit',
        element: <EditResume />,
      },
      {
        path: '/dashboard/templates',
        element: <TemplateGallery />,
      },
      {
        path: '/dashboard/ai-tools',
        element: (
          <ComingSoon
            title="AI Optimization & ATS Scoring"
            phase="Phase 4 — AI System"
            description="ATS keyword matching, intelligent summary generators, and resume optimization will be available here."
          />
        ),
      },
      {
        path: '/dashboard/career-tools',
        element: (
          <ComingSoon
            title="Career Assistant & Job Tracker"
            phase="Phase 6 — Career Tools"
            description="Cover letter generator, job application tracker, and career insights will be available here."
          />
        ),
      },
      {
        path: '/dashboard/billing',
        element: (
          <ComingSoon
            title="Subscription & Billing Engine"
            phase="Phase 5 — Monetization (Paystack)"
            description="Paystack and M-PESA subscription management for PRO/PREMIUM plans will be available here."
          />
        ),
      },
      {
        path: '/dashboard/settings',
        element: <Settings />,
      },
    ],
  },
  {
    path: '/my-resume/:resumeId/view',
    element: <ViewResume />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);

function AppRoot() {
  if (!PUBLISHABLE_KEY) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-center">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border p-6 rounded-2xl shadow-lg space-y-3">
          <h1 className="text-xl font-bold text-red-600">Missing Clerk Publishable Key</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Please define <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 p-1 rounded">VITE_CLERK_PUBLISHABLE_KEY</code> in your environment file (<code className="font-mono text-xs">.env</code>).
          </p>
        </div>
      </div>
    );
  }

  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      afterSignOutUrl="/"
      fallbackRedirectUrl="/dashboard"
      forceRedirectUrl="/dashboard"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
    >
      <RouterProvider router={router} />
    </ClerkProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AppRoot />
    </ErrorBoundary>
  </React.StrictMode>
);


