import React, { useEffect, useState, useCallback } from 'react';
import AddResume from './components/AddResume';
import { useUser } from '@clerk/react';
import GlobalApi from './../../service/GlobalApi';
import BillingApi from '@/service/BillingApi';
import ResumeCardItem from './components/ResumeCardItem';
import { syncUserWithApp } from '@/lib/userSync';
import { Sparkles, FileText, ShieldCheck, Zap, ArrowUpRight, AlertCircle, RefreshCw, CreditCard, Upload, Globe, FolderGit2, CheckCircle2, Crown, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PLAN_CONFIG } from '@/lib/billing/plans';
import ThemeToggle from '@/components/custom/ThemeToggle';
import UpgradeModal from '@/components/custom/UpgradeModal';
import ResumeImportModal from '@/components/modals/ResumeImportModal';
import PortfolioGeneratorModal from '@/components/modals/PortfolioGeneratorModal';
import GitHubImportModal from '@/components/modals/GitHubImportModal';
import ExportToLinkedInModal from '@/components/modals/ExportToLinkedInModal';

function Dashboard() {
  const { user } = useUser();
  const [resumeList, setResumeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appUser, setAppUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [aiUsage, setAiUsage] = useState({ usedCount: 0, limit: 10 });
  const [syncStatus, setSyncStatus] = useState('idle'); // idle | syncing | success | error
  const [fetchError, setFetchError] = useState(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [githubModalOpen, setGithubModalOpen] = useState(false);
  const [linkedInModalOpen, setLinkedInModalOpen] = useState(false);

  const GetResumesList = useCallback(() => {
    setLoading(true);
    setFetchError(null);
    const userEmail = user?.primaryEmailAddress?.emailAddress || user?.email || '';
    GlobalApi.GetUserResumes(userEmail)
      .then((resp) => {
        setResumeList(resp?.data?.data || []);
      })
      .catch((err) => {
        console.error('Failed to fetch resumes:', err);
        setFetchError('Unable to load resumes from workspace storage.');
        setResumeList([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  useEffect(() => {
    if (user) {
      setSyncStatus('syncing');
      try {
        const synced = syncUserWithApp(user);
        setAppUser(synced);
        setSyncStatus('success');
      } catch (err) {
        console.error('User sync error in Dashboard:', err);
        setSyncStatus('error');
      }
      GetResumesList();

      const userEmail = user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress || '';
      // Fetch live subscription status with userEmail
      BillingApi.getSubscription(user.id, userEmail)
        .then(setSubscription)
        .catch(console.error);

      // Fetch AI usage metrics
      fetch(`/api/ai/usage?userId=${encodeURIComponent(user.id)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.success && data?.data) {
            setAiUsage(data.data);
          }
        })
        .catch(console.error);
    } else {
      setLoading(false);
    }
  }, [user, GetResumesList]);

  const handleRetry = () => {
    if (user) {
      const synced = syncUserWithApp(user);
      setAppUser(synced);
      setSyncStatus('success');
    }
    GetResumesList();
  };

  const safeResumes = Array.isArray(resumeList) ? resumeList : [];
  const activePlanId = (subscription?.planId || 'free').toLowerCase();
  const currentPlan = PLAN_CONFIG[activePlanId] || PLAN_CONFIG.free;

  const maxResumes = currentPlan.maxResumes;
  const isResumeLimitReached = safeResumes.length >= maxResumes;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Platform Administrator Notice Banner */}
      {user?.primaryEmailAddress?.emailAddress === 'austinemakwaka254@gmail.com' && (
        <div className="bg-indigo-50/90 dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/40 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-slate-900 dark:text-slate-100 shadow-sm transition-colors">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-600 text-white font-bold text-xs shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Authorized Platform Administrator Account</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                You are logged in as <strong>austinemakwaka254@gmail.com</strong>. Access user management, Paystack subscriptions, and system settings in the Admin Platform.
              </p>
            </div>
          </div>
          <Link to="/admin" className="shrink-0">
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
              Open Admin Platform →
            </Button>
          </Link>
        </div>
      )}

      {/* User Sync or Fetch Error Banner */}
      {(syncStatus === 'error' || fetchError) && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 p-4 rounded-xl flex items-center justify-between text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>{fetchError || 'User profile synchronization warning. Some settings may be cached.'}</span>
          </div>
          <Button onClick={handleRetry} size="sm" variant="outline" className="gap-1.5 text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> Retry Sync
          </Button>
        </div>
      )}

      {/* Welcome Hero Card */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-yellow-300" /> Active Plan: <span className="font-bold text-white uppercase">{currentPlan.name}</span>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${currentPlan.badgeColor}`}>
              {currentPlan.badge}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {appUser?.displayName || user?.firstName || 'Professional'}!
          </h1>
          <p className="text-purple-100 text-sm max-w-xl">
            Target Role: <span className="font-semibold text-white">{appUser?.targetRole || 'Full Stack Developer'}</span> ({appUser?.careerLevel || 'Mid Level'})
          </p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <ThemeToggle variant="ghost" className="bg-white/10 text-white border-white/20 hover:bg-white/20" showLabel={true} />
          <Link to="/dashboard/billing">
            <button className="px-4 py-2 bg-white text-purple-700 hover:bg-purple-50 rounded-xl font-semibold text-xs shadow transition-all flex items-center gap-1.5">
              <CreditCard className="h-4 w-4" /> Subscription & Billing
            </button>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase">Active Resumes</span>
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{safeResumes.length} / {maxResumes >= 999 ? '∞' : maxResumes}</div>
          <p className="text-xs text-slate-400">{currentPlan.name} Plan Allocation</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase">Actual Subscription Plan</span>
            <Crown className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <span>{currentPlan.name}</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${currentPlan.badgeColor}`}>
              {subscription?.status || 'ACTIVE'}
            </span>
          </div>
          <Link to="/dashboard/billing" className="text-xs text-primary font-semibold hover:underline block">
            Manage Plan & Billing →
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase">Monthly AI Operations</span>
            <Sparkles className="h-4 w-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{aiUsage.usedCount || 0} / {currentPlan.aiQuotaMonthly >= 999 ? '∞' : currentPlan.aiQuotaMonthly}</div>
          <p className="text-xs text-slate-400">Rate Limited & Server Protected</p>
        </div>

      </div>

      {/* Actual Subscription Plan Overview Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-3 rounded-xl ${currentPlan.badgeColor} shrink-0`}>
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Your Subscription: <span className="text-primary">{currentPlan.name} Plan</span>
                </h2>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${currentPlan.badgeColor}`}>
                  {currentPlan.badge}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {subscription?.status || 'ACTIVE'}
                </span>
                {subscription?.isAdmin && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    Platform Administrator (Unlimited)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {currentPlan.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
            {activePlanId === 'free' ? (
              <Button
                onClick={() => setUpgradeModalOpen(true)}
                className="bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white shadow-md text-xs font-semibold gap-1.5"
              >
                <Zap className="w-4 h-4 fill-current" /> Upgrade to Pro
              </Button>
            ) : (
              <Button
                onClick={() => setUpgradeModalOpen(true)}
                variant="outline"
                className="text-xs font-semibold gap-1.5"
              >
                <Crown className="w-4 h-4 text-purple-500" /> Change Plan
              </Button>
            )}
            <Link to="/dashboard/billing">
              <Button variant="secondary" className="text-xs font-semibold gap-1.5">
                <CreditCard className="w-4 h-4" /> Billing & Payments
              </Button>
            </Link>
          </div>
        </div>

        {/* Quotas & Capacity Usage Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Resumes Allocation */}
          <div className="space-y-2 p-4 bg-slate-50/70 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-500" /> Active Resume Capacity
              </span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {safeResumes.length} / {maxResumes >= 999 ? 'Unlimited' : maxResumes} Resumes
              </span>
            </div>
            <Progress
              value={maxResumes >= 999 ? 12 : Math.min(100, (safeResumes.length / maxResumes) * 100)}
              className="h-2.5"
            />
            <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
              <span>{maxResumes >= 999 ? 'Unlimited resume creation' : `${Math.max(0, maxResumes - safeResumes.length)} creation slots remaining`}</span>
              {isResumeLimitReached && <span className="text-amber-600 font-bold">Limit Reached</span>}
            </div>
          </div>

          {/* Monthly AI Actions Allocation */}
          <div className="space-y-2 p-4 bg-slate-50/70 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-500" /> Monthly AI Credits Allocation
              </span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {aiUsage.usedCount || 0} / {currentPlan.aiQuotaMonthly >= 999 ? '1,000 (Admin Unlimited)' : currentPlan.aiQuotaMonthly} Actions Used
              </span>
            </div>
            <Progress
              value={currentPlan.aiQuotaMonthly >= 999 ? 15 : Math.min(100, ((aiUsage.usedCount || 0) / currentPlan.aiQuotaMonthly) * 100)}
              className="h-2.5"
            />
            <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
              <span>Server-side rate protection active</span>
              <span>Monthly reset</span>
            </div>
          </div>
        </div>

        {/* Included Plan Features Checklist */}
        <div className="pt-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
            Active Features & Entitlements Included
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {currentPlan.features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Resume Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-slate-100">My Resumes</h2>
            <p className="text-xs text-slate-500">Create, edit, import, and publish your professional AI resumes</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImportModalOpen(true)}
              className="gap-1.5 text-xs font-semibold border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
            >
              <Upload className="h-3.5 w-3.5" /> Import PDF / DOCX
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setPortfolioModalOpen(true)}
              className="gap-1.5 text-xs font-semibold border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
            >
              <Globe className="h-3.5 w-3.5" /> Portfolio Site Generator
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setLinkedInModalOpen(true)}
              className="gap-1.5 text-xs font-semibold border-sky-200 dark:border-sky-900 text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50"
            >
              <Linkedin className="h-3.5 w-3.5 fill-current" /> Export to LinkedIn
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setGithubModalOpen(true)}
              className="gap-1.5 text-xs font-semibold border-purple-200 dark:border-purple-900 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50"
            >
              <FolderGit2 className="h-3.5 w-3.5" /> Import GitHub
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {isResumeLimitReached ? (
            <div
              onClick={() => setUpgradeModalOpen(true)}
              className="p-14 py-24 border items-center flex flex-col justify-center bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 rounded-lg h-[280px] hover:scale-102 transition-all cursor-pointer text-center space-y-2"
            >
              <Zap className="w-8 h-8 text-amber-500" />
              <div className="font-bold text-sm text-slate-900 dark:text-slate-100">Resume Limit Reached</div>
              <p className="text-xs text-slate-500 px-2">Upgrade to Pro to create up to 25 resumes</p>
              <Button size="sm" className="text-xs mt-2">Upgrade Now</Button>
            </div>
          ) : (
            <AddResume refreshData={GetResumesList} />
          )}

          {loading ? (
            [1, 2, 3].map((_, index) => (
              <div key={index} className="h-[280px] rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))
          ) : safeResumes.length > 0 ? (
            safeResumes.map((resume, index) => (
              <ResumeCardItem
                resume={resume}
                key={resume.documentId || resume.resumeId || index}
                refreshData={GetResumesList}
              />
            ))
          ) : null}
        </div>
      </div>

      <UpgradeModal
        open={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        recommendedPlan="pro"
        title="Resume Limit Reached"
        description={`Your ${currentPlan.name} allows a maximum of ${maxResumes} active resumes. Upgrade to Pro for 25 resumes and premium templates.`}
      />

      {/* Future Roadmap Modules Section */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Core Engine Capabilities
          </h2>
          <span className="text-xs text-slate-400">System Architecture</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <Link to="/dashboard/templates" className="block">
            <div className="p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 hover:border-primary transition-all space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Template Engine</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 text-[10px]">Templates</span>
              </div>
              <p className="text-xs text-slate-500">20+ Premium customizable resume templates.</p>
            </div>
          </Link>

          <Link to="/dashboard/ai-tools" className="block">
            <div className="p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 hover:border-primary transition-all space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Monetization & Billing</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 text-[10px]">Monetization</span>
              </div>
              <p className="text-xs text-slate-500">Paystack checkout & plan entitlement engine.</p>
            </div>
          </Link>

          <Link to="/dashboard/career-tools" className="block">
            <div className="p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 hover:border-primary transition-all space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Career Tools & Job Tracker</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 text-[10px]">Career Tools</span>
              </div>
              <p className="text-xs text-slate-500">Cover letter builder, job application tracking.</p>
            </div>
          </Link>

        </div>
      </div>

      {/* Global Modals */}
      <ResumeImportModal
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        onSuccess={() => GetResumesList()}
      />

      <PortfolioGeneratorModal
        open={portfolioModalOpen}
        onOpenChange={setPortfolioModalOpen}
        resumes={safeResumes}
      />

      <GitHubImportModal
        open={githubModalOpen}
        onOpenChange={setGithubModalOpen}
        resumes={safeResumes}
        onSaved={() => GetResumesList()}
      />

      <ExportToLinkedInModal
        open={linkedInModalOpen}
        onOpenChange={setLinkedInModalOpen}
        resumes={safeResumes}
      />

    </div>
  );
}

export default Dashboard;

