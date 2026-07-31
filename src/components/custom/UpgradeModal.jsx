import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { Button } from "../ui/button";
import { Sparkles, Check, Crown, Zap, ArrowRight, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/react";
import { PLAN_CONFIG, formatCurrency } from "@/lib/billing/plans";
import BillingApi from "@/service/BillingApi";
import { toast } from "sonner";

export default function UpgradeModal({ open, onClose, title, description, recommendedPlan = "pro" }) {
  const navigate = useNavigate();
  const { user } = useUser();
  const [loading, setLoading] = useState(false);

  const plan = PLAN_CONFIG[recommendedPlan] || PLAN_CONFIG.pro;

  const handleQuickUpgrade = async (targetPlanId = "pro") => {
    if (!user) {
      toast.info("Please sign in to upgrade your subscription.");
      navigate("/auth/sign-in");
      return;
    }

    setLoading(true);
    try {
      const checkoutData = await BillingApi.initializeCheckout({
        planId: targetPlanId,
        billingInterval: "monthly",
        userEmail: user.primaryEmailAddress?.emailAddress || user.emailAddresses[0]?.emailAddress || "user@example.com",
        userId: user.id,
      });

      toast.success("Initializing Paystack Checkout...");

      if (checkoutData.authorizationUrl) {
        if (checkoutData.isSimulated) {
          // If simulated test mode, verify automatically and redirect
          const verified = await BillingApi.verifyPayment(checkoutData.reference, user.id);
          toast.success(verified.message || "Upgraded successfully!");
          onClose();
          navigate("/dashboard/billing?success=true");
        } else {
          // Redirect to Paystack secure checkout page
          window.location.href = checkoutData.authorizationUrl;
        }
      }
    } catch (err) {
      console.error("Upgrade initialization error:", err);
      toast.error(err.message || "Failed to initialize payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg p-6 bg-white dark:bg-slate-900 border rounded-2xl shadow-2xl">
        <DialogHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Crown className="w-6 h-6" />
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight">
            {title || "Unlock Premium SaaS Capabilities"}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-600 dark:text-slate-400">
            {description || "Upgrade your plan to unlock premium templates, higher AI limits, and advanced career tools."}
          </DialogDescription>
        </DialogHeader>

        <div className="my-6 space-y-4">
          {/* Featured Upgrade Card */}
          <div className="p-4 rounded-xl border-2 border-primary/50 bg-primary/5 dark:bg-primary/10 relative">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">Recommended</span>
                <h4 className="font-bold text-lg text-slate-900 dark:text-slate-100">{plan.name} Plan</h4>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-xl text-primary">{formatCurrency(plan.priceMonthly)}</div>
                <div className="text-[11px] text-slate-500">per month</div>
              </div>
            </div>

            <ul className="space-y-2 my-3 text-xs text-slate-700 dark:text-slate-300">
              {plan.features.slice(0, 4).map((feat, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Button
              onClick={() => handleQuickUpgrade(plan.id)}
              disabled={loading}
              className="w-full mt-2 font-semibold shadow-md gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Preparing Checkout...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Upgrade to {plan.name} ({formatCurrency(plan.priceMonthly)})</span>
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between px-1 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Secure Paystack Payment</span>
            </div>
            <button
              onClick={() => {
                onClose();
                navigate("/pricing");
              }}
              className="text-primary hover:underline font-semibold flex items-center gap-1"
            >
              <span>View all plans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
