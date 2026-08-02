import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react';
import { ThemeProvider } from 'next-themes';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import SignInPage from './auth/sign-in/index.jsx';
import SignUpPage from './auth/sign-up/index.jsx';
import Home from './home/index.jsx';
import Dashboard from './dashboard/index.jsx';
import EditResume from './dashboard/resume/[resumeId]/edit/index.jsx';
import ViewResume from './my-resume/[resumeId]/view/index.jsx';
import Pricing from './pages/Pricing.jsx';
import Privacy from './pages/Privacy.jsx';
import Terms from './pages/Terms.jsx';
import Billing from './pages/Billing.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Settings from './pages/Settings.jsx';
import TemplateGallery from './pages/TemplateGallery.jsx';
import AiTools from './pages/AiTools.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import NotFound from './pages/NotFound.jsx';
import AuthDebugPage from './pages/debug/auth-debug.jsx';
import PublicResumeView from './pages/public/PublicResumeView.jsx';
import PortfolioView from './pages/public/PortfolioView.jsx';

// Phase 6 Career Tools Pages
import CareerDashboard from './pages/career/CareerDashboard.jsx';
import ApplicationsTracker from './pages/career/ApplicationsTracker.jsx';
import ApplicationDetail from './pages/career/ApplicationDetail.jsx';
import TailorResumeWorkspace from './pages/career/TailorResumeWorkspace.jsx';
import CoverLetterList from './pages/career/CoverLetterList.jsx';
import CoverLetterEditor from './pages/career/CoverLetterEditor.jsx';
import InterviewPrepList from './pages/career/InterviewPrepList.jsx';
import InterviewPrepDetail from './pages/career/InterviewPrepDetail.jsx';
import ResumeMatchPage from './pages/career/ResumeMatchPage.jsx';
import SkillGapPage from './pages/career/SkillGapPage.jsx';

// Phase 7 Admin Platform Pages
import AdminGuard from './components/AdminGuard.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminUserDetail from './pages/admin/AdminUserDetail.jsx';
import AdminSubscriptions from './pages/admin/AdminSubscriptions.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminTemplates from './pages/admin/AdminTemplates.jsx';
import AdminAi from './pages/admin/AdminAi.jsx';
import AdminCareer from './pages/admin/AdminCareer.jsx';
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx';
import AdminAuditLogs from './pages/admin/AdminAuditLogs.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/pricing',
    element: <Pricing />,
  },
  {
    path: '/privacy',
    element: <Privacy />,
  },
  {
    path: '/terms',
    element: <Terms />,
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
        element: <AiTools />,
      },
      {
        path: '/dashboard/career',
        element: <CareerDashboard />,
      },
      {
        path: '/career',
        element: <CareerDashboard />,
      },
      {
        path: '/dashboard/career-tools',
        element: <CareerDashboard />,
      },
      {
        path: '/dashboard/applications',
        element: <ApplicationsTracker />,
      },
      {
        path: '/applications',
        element: <ApplicationsTracker />,
      },
      {
        path: '/dashboard/applications/:id',
        element: <ApplicationDetail />,
      },
      {
        path: '/applications/:id',
        element: <ApplicationDetail />,
      },
      {
        path: '/dashboard/applications/:id/tailor',
        element: <TailorResumeWorkspace />,
      },
      {
        path: '/dashboard/cover-letters',
        element: <CoverLetterList />,
      },
      {
        path: '/cover-letters',
        element: <CoverLetterList />,
      },
      {
        path: '/dashboard/cover-letters/new',
        element: <CoverLetterEditor />,
      },
      {
        path: '/cover-letters/new',
        element: <CoverLetterEditor />,
      },
      {
        path: '/dashboard/cover-letters/:id/edit',
        element: <CoverLetterEditor />,
      },
      {
        path: '/cover-letters/:id/edit',
        element: <CoverLetterEditor />,
      },
      {
        path: '/dashboard/career/resume-match',
        element: <ResumeMatchPage />,
      },
      {
        path: '/career/resume-match',
        element: <ResumeMatchPage />,
      },
      {
        path: '/dashboard/career/skill-gap',
        element: <SkillGapPage />,
      },
      {
        path: '/career/skill-gap',
        element: <SkillGapPage />,
      },
      {
        path: '/dashboard/interview-prep',
        element: <InterviewPrepList />,
      },
      {
        path: '/interview-prep',
        element: <InterviewPrepList />,
      },
      {
        path: '/dashboard/interview-prep/:id',
        element: <InterviewPrepDetail />,
      },
      {
        path: '/dashboard/billing',
        element: <Billing />,
      },
      {
        path: '/billing/callback',
        element: <Billing />,
      },
      {
        path: '/dashboard/settings',
        element: <Settings />,
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <AdminGuard>
        <AdminLayout />
      </AdminGuard>
    ),
    children: [
      { path: '', element: <AdminOverview /> },
      { path: 'users', element: <AdminUsers /> },
      { path: 'users/:id', element: <AdminUserDetail /> },
      { path: 'subscriptions', element: <AdminSubscriptions /> },
      { path: 'payments', element: <AdminPayments /> },
      { path: 'templates', element: <AdminTemplates /> },
      { path: 'ai', element: <AdminAi /> },
      { path: 'career', element: <AdminCareer /> },
      { path: 'analytics', element: <AdminAnalytics /> },
      { path: 'audit-logs', element: <AdminAuditLogs /> },
      { path: 'settings', element: <AdminSettings /> },
    ],
  },
  {
    path: '/r/:slug',
    element: <PublicResumeView />,
  },
  {
    path: '/portfolio/:slug',
    element: <PortfolioView />,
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
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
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
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AppRoot />
    </ErrorBoundary>
  </React.StrictMode>
);


