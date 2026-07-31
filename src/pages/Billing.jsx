import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CreditCard,
  Sparkles,
  FileText,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Clock,
  Receipt,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { PLAN_CONFIG, formatCurrency } from "@/lib/billing/plans";
import BillingApi from "@/service/BillingApi";
import GlobalApi from "../../service/GlobalApi";
import ReceiptModal from "@/components/custom/ReceiptModal";
import UpgradeModal from "@/components/custom/UpgradeModal";
import { toast } from "sonner";

export default function Billing() {
  const { user, isLoaded } = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [subscription, setSubscription] = useState(null);
  const [payments, setPayments] = useState([]);
  const [resumeCount, setResumeCount] = useState(0);
  const [aiUsage, setAiUsage] = useState({ usedCount: 0, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [verifyingRef, setVerifyingRef] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [targetUpgradePlan, setTargetUpgradePlan] = useState("pro");

  // Load billing data
  const loadBillingData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const userEmail = user.primaryEmailAddress?.emailAddress || "user@example.com";

      const [subData, payData, resumesRes, usageRes] = await Promise.all([
        BillingApi.getSubscription(user.id),
        BillingApi.getPaymentHistory(user.id),
        GlobalApi.GetUserResumes(userEmail),
        fetch(`/api/ai/usage?userId=${encodeURIComponent(user.id)}`).then((r) => r.json()),
      ]);

      setSubscription(subData);
      setPayments(payData || []);
      
      const resumesList = resumesRes?.data?.data || [];
      setResumeCount(resumesList.length);

      if (usageRes?.success && usageRes.data) {
        setAiUsage(usageRes.data);
      }
    } catch (err) {
      console.error("Error loading billing page data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded && user) {
      loadBillingData();
    }
  }, [isLoaded, user]);

  // Handle Paystack callback reference verification
  useEffect(() => {
    const reference = searchParams.get("verify_reference") || searchParams.get("reference") || searchParams.get("trxref");
    if (reference && user && !verifyingRef) {
      setVerifyingRef(reference);
      toast.info("Verifying Paystack transaction securely with server...");

      BillingApi.verifyPayment(reference, user.id)
        .then((res) => {
          toast.success(res.message || "Payment verified! Subscription updated.");
          searchParams.delete("verify_reference");
          searchParams.delete("reference");
          searchParams.delete("trxref");
          searchParams.delete("success");
          setSearchParams(searchParams);
          loadBillingData();
        })
        .catch((err) => {
          console.error("Payment verification failed:", err);
          toast.error(err.message || "Could not verify payment reference.");
        })
        .finally(() => {
          setVerifyingRef(null);
        });
    }
  }, [searchParams, user]);

  const activePlanId = (subscription?.planId || "free").toLowerCase();
  const currentPlanConfig = PLAN_CONFIG[activePlanId] || PLAN_CONFIG.free;

  const handleCancelSubscription = async () => {
    if (!user) return;
    if (!window.confirm("Are you sure you want to cancel your active subscription? You will retain access until the end of your current billing period.")) {
      return;
    }

    try {
      const updated = await BillingApi.cancelSubscription(user.id);
      toast.success("Subscription set to cancel at end of billing period.");
      setSubscription(updated);
    } catch (err) {
      toast.error(err.message || "Failed to cancel subscription.");
    }
  };

  const handleStartUpgrade = (planId) => {
    setTargetUpgradePlan(planId);
    setUpgradeModalOpen(true);
  };

  if (!isLoaded || loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading subscription details...</p>
      </div>
    );
  }

  const resumeLimit = currentPlanConfig.maxResumes;
  const resumePercentage = Math.min(100, Math.round((resumeCount / resumeLimit) * 100));

  const aiLimit = currentPlanConfig.aiQuotaMonthly;
  const aiPercentage = Math.min(100, Math.round((aiUsage.usedCount / aiLimit) * 100));

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-primary" /> Subscription & Billing Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your plan, Paystack payment history, usage quotas, and entitlement settings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadBillingData} className="gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
          </Button>
          <Button size="sm" onClick={() => navigate("/pricing")} className="gap-1.5">
            <Zap className="w-3.5 h-3.5" /> View Pricing Matrix
          </Button>
        </div>
      </div>

      {/* Verification Spinner banner if active */}
      {verifyingRef && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center gap-3 text-amber-800 dark:text-amber-200 text-xs">
          <div className="w-4 h-4 rounded-full border-2 border-amber-600 border-t-transparent animate-spin shrink-0" />
          <span>Verifying Paystack payment reference <strong>{verifyingRef}</strong> directly with server...</span>
        </div>
      )}

      {/* Top Cards Grid: Current Subscription & Entitlement Meters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Current Plan Summary */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Plan</span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${currentPlanConfig.badgeColor}`}>
                {currentPlanConfig.badge}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{currentPlanConfig.name} Plan</h2>
              <span className="text-xs font-semibold text-slate-500 capitalize">({subscription?.billingInterval || "monthly"})</span>
            </div>

            <p className="text-xs text-slate-500 mb-4">{currentPlanConfig.tagline}</p>

            {/* Status Badge */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {subscription?.status || "ACTIVE"}
                </span>
              </div>
              {subscription?.currentPeriodEnd && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">
                    {subscription.cancelAtPeriodEnd ? "Cancels On:" : "Renews On:"}
                  </span>
                  <span className="font-medium">
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Price:</span>
                <span className="font-bold">
                  {formatCurrency(
                    subscription?.billingInterval === "yearly"
                      ? currentPlanConfig.priceYearly
                      : currentPlanConfig.priceMonthly
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            {activePlanId !== "free" && !subscription?.cancelAtPeriodEnd && (
              <button
                onClick={handleCancelSubscription}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium underline"
              >
                Cancel Subscription
              </button>
            )}
            {activePlanId === "free" && (
              <Button onClick={() => handleStartUpgrade("pro")} className="w-full gap-2 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5" /> Upgrade to Pro ({formatCurrency(PLAN_CONFIG.pro.priceMonthly)})
              </Button>
            )}
          </div>
        </div>

        {/* Card 2 & 3: Active Quotas & Usage Meters */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold mb-1 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Active Entitlement Meters
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Real-time usage tracked by the backend entitlement engine.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Resume Meter */}
              <div className="p-4 rounded-xl border bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                    <FileText className="w-4 h-4 text-primary" /> Active Resumes
                  </div>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {resumeCount} / {resumeLimit >= 999 ? "∞" : resumeLimit}
                  </span>
                </div>

                <Progress value={resumeLimit >= 999 ? 10 : resumePercentage} className="h-2" />

                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>{resumeLimit - resumeCount > 0 ? `${resumeLimit - resumeCount} remaining` : "Limit reached"}</span>
                  <span>{resumePercentage}%</span>
                </div>
              </div>

              {/* AI Operations Meter */}
              <div className="p-4 rounded-xl border bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Monthly AI Actions
                  </div>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {aiUsage.usedCount} / {aiLimit}
                  </span>
                </div>

                <Progress value={aiPercentage} className="h-2" />

                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>{aiLimit - aiUsage.usedCount > 0 ? `${aiLimit - aiUsage.usedCount} remaining` : "Limit reached"}</span>
                  <span>{aiPercentage}%</span>
                </div>
              </div>

            </div>
          </div>

          {/* Quick Upgrade Callout Banner if Free or Low Quota */}
          {(activePlanId === "free" || resumePercentage >= 80 || aiPercentage >= 80) && (
            <div className="p-3.5 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-primary font-medium">
                <Zap className="w-4 h-4 shrink-0" />
                <span>Need more AI generations or resume slots? Upgrade your plan anytime.</span>
              </div>
              <Button size="sm" onClick={() => handleStartUpgrade("pro")} className="shrink-0 text-xs py-1 h-8">
                Upgrade Plan
              </Button>
            </div>
          )}
        </div>

      </div>

      {/* Payment History Table */}
      <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Verified Payment History</h3>
            <p className="text-xs text-slate-500">All payments are verified server-side with Paystack API records.</p>
          </div>
          <span className="text-xs font-bold text-slate-500">{payments.length} Transactions</span>
        </div>

        {payments.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs border border-dashed rounded-xl">
            No payments recorded yet. Active Free tier subscription.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-3 font-semibold">Description</th>
                  <th className="py-2.5 px-3 font-semibold">Reference</th>
                  <th className="py-2.5 px-3 font-semibold">Amount</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {payments.map((pay) => (
                  <tr key={pay.id || pay.providerReference} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-3 font-medium">
                      {new Date(pay.paidAt || pay.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3">{pay.description || `Plan Upgrade (${pay.planId})`}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{pay.providerReference}</td>
                    <td className="py-3 px-3 font-bold">{formatCurrency(pay.amount, pay.currency || "KES")}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          pay.status === "SUCCESS"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : pay.status === "PENDING"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                        }`}
                      >
                        {pay.status === "SUCCESS" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : pay.status === "PENDING" ? (
                          <Clock className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        {pay.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {pay.status === "SUCCESS" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedReceipt(pay)}
                          className="h-7 text-xs gap-1 text-primary"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Receipt
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <ReceiptModal
        payment={selectedReceipt}
        open={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
      />

      <UpgradeModal
        open={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        recommendedPlan={targetUpgradePlan}
        title="Upgrade Your SaaS Plan"
        description="Select a plan tier below to process secure transaction via Paystack."
      />
    </div>
  );
}
