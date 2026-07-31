import React, { useEffect, useState, useCallback } from 'react';
import AddResume from './components/AddResume';
import { useUser } from '@clerk/react';
import GlobalApi from './../../service/GlobalApi';
import BillingApi from '@/service/BillingApi';
import ResumeCardItem from './components/ResumeCardItem';
import { syncUserWithApp } from '@/lib/userSync';
import { Sparkles, FileText, ShieldCheck, Zap, ArrowUpRight, AlertCircle, RefreshCw, CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PLAN_CONFIG } from '@/lib/billing/plans';
import UpgradeModal from '@/components/custom/UpgradeModal';

function Dashboard() {
  const { user } = useUser();
  const [resumeList, setResumeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appUser, setAppUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle | syncing | success | error
  const [fetchError, setFetchError] = useState(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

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

      // Fetch live subscription status
      BillingApi.getSubscription(user.id)
        .then(setSubscription)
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300" /> SaaS Billing & Entitlement Engine Active
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {appUser?.displayName || user?.firstName || 'Professional'}!
          </h1>
          <p className="text-purple-100 text-sm max-w-xl">
            Target Role: <span className="font-semibold text-white">{appUser?.targetRole || 'Full Stack Developer'}</span> ({appUser?.careerLevel || 'Mid Level'})
          </p>
        </div>
        
        <div className="flex gap-2">
          <Link to="/dashboard/billing">
            <button className="px-4 py-2 bg-white text-purple-700 hover:bg-purple-50 rounded-xl font-semibold text-xs shadow transition-all flex items-center gap-1.5">
              <CreditCard className="h-4 w-4" /> Manage Subscription
            </button>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase">Active Resumes</span>
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold">{safeResumes.length} / {maxResumes >= 999 ? '∞' : maxResumes}</div>
          <p className="text-xs text-slate-400">{currentPlan.name} Quotas Enforced</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase">Subscription Plan</span>
            <Zap className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold flex items-center gap-2">
            <span>{currentPlan.name}</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${currentPlan.badgeColor}`}>
              {currentPlan.badge}
            </span>
          </div>
          <Link to="/dashboard/billing" className="text-xs text-primary font-semibold hover:underline block">
            View Billing & Payments →
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase">Monthly AI Credits</span>
            <Sparkles className="h-4 w-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold">{currentPlan.aiQuotaMonthly} Actions</div>
          <p className="text-xs text-slate-400">Server-Side Rate Limited</p>
        </div>

      </div>

      {/* Main Resume Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-slate-100">My Resumes</h2>
            <p className="text-xs text-slate-500">Create, edit, and duplicate your professional AI resumes</p>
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
            <Sparkles className="h-4 w-4 text-primary" /> Roadmap Capability Status
          </h2>
          <span className="text-xs text-slate-400">Fixed 8-Phase Architecture</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <Link to="/dashboard/templates" className="block">
            <div className="p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 hover:border-primary transition-all space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Template Engine</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 text-[10px]">Phase 3</span>
              </div>
              <p className="text-xs text-slate-500">20+ Premium customizable resume templates.</p>
            </div>
          </Link>

          <Link to="/dashboard/ai-tools" className="block">
            <div className="p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 hover:border-primary transition-all space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Monetization & Billing</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 text-[10px]">Phase 5</span>
              </div>
              <p className="text-xs text-slate-500">Paystack checkout & plan entitlement engine.</p>
            </div>
          </Link>

          <Link to="/dashboard/career-tools" className="block">
            <div className="p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 hover:border-primary transition-all space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Career Tools & Job Tracker</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 text-[10px]">Phase 6</span>
              </div>
              <p className="text-xs text-slate-500">Cover letter builder, job application tracking.</p>
            </div>
          </Link>

        </div>
      </div>

    </div>
  );
}

export default Dashboard;

