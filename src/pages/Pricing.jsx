import React, { useState, useEffect } from "react";
import Header from "@/components/custom/Header";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, useUser } from "@clerk/react";
import { PLAN_CONFIG, formatCurrency } from "@/lib/billing/plans";
import BillingApi from "@/service/BillingApi";
import { toast } from "sonner";

export default function Pricing() {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const [billingInterval, setBillingInterval] = useState("monthly"); // 'monthly' | 'yearly'
  const [currentSub, setCurrentSub] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(null);

  useEffect(() => {
    if (user) {
      BillingApi.getSubscription(user.id).then(setCurrentSub).catch(console.error);
    }
  }, [user]);

  const activePlanId = (currentSub?.planId || "free").toLowerCase();

  const handleSelectPlan = async (planId) => {
    if (planId === "free") {
      if (isSignedIn) {
        navigate("/dashboard");
      } else {
        navigate("/auth/sign-up");
      }
      return;
    }

    if (!isSignedIn || !user) {
      toast.info("Please sign in or create an account to subscribe.");
      navigate("/auth/sign-in");
      return;
    }

    setLoadingPlan(planId);
    try {
      const checkoutData = await BillingApi.initializeCheckout({
        planId,
        billingInterval,
        userEmail: user.primaryEmailAddress?.emailAddress || user.emailAddresses[0]?.emailAddress || "user@example.com",
        userId: user.id,
      });

      if (checkoutData.authorizationUrl) {
        if (checkoutData.isSimulated) {
          const verified = await BillingApi.verifyPayment(checkoutData.reference, user.id);
          toast.success(verified.message || "Plan updated successfully!");
          navigate("/dashboard/billing?success=true");
        } else {
          window.location.href = checkoutData.authorizationUrl;
        }
      }
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error(err.message || "Failed to initialize payment checkout.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4 max-w-7xl mx-auto w-full">
        {/* Title & Toggle */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Simple, Transparent SaaS Pricing in KES
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Accelerate Your Job Search with <span className="text-primary">AI Power</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Choose the perfect tier for your career goals. Upgrade, downgrade, or cancel anytime securely.
          </p>

          {/* Billing Cycle Switch */}
          <div className="pt-4 flex items-center justify-center gap-3">
            <span className={`text-sm font-semibold ${billingInterval === "monthly" ? "text-slate-900 dark:text-slate-100" : "text-slate-500"}`}>
              Monthly Billing
            </span>
            <button
              onClick={() => setBillingInterval(billingInterval === "monthly" ? "yearly" : "monthly")}
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-300 dark:bg-slate-700 transition-colors focus:outline-none"
              role="switch"
              aria-checked={billingInterval === "yearly"}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  billingInterval === "yearly" ? "translate-x-6 bg-primary" : "translate-x-1"
                }`}
              />
            </button>
            <div className="flex items-center gap-1.5">
              <span className={`text-sm font-semibold ${billingInterval === "yearly" ? "text-slate-900 dark:text-slate-100" : "text-slate-500"}`}>
                Yearly Billing
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Save ~17%
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-16">
          {Object.values(PLAN_CONFIG).map((plan) => {
            const isCurrent = activePlanId === plan.id;
            const price = billingInterval === "yearly" ? plan.priceYearly : plan.priceMonthly;
            const periodLabel = billingInterval === "yearly" ? "/ year" : "/ month";
            const isLoading = loadingPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all bg-white dark:bg-slate-900 border ${
                  plan.id === "pro"
                    ? "border-2 border-primary shadow-xl ring-1 ring-primary/20 scale-102"
                    : "border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md"
                }`}
              >
                {plan.id === "pro" && (
                  <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-white text-[11px] font-bold tracking-wide shadow">
                    MOST POPULAR
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-extrabold text-xl text-slate-900 dark:text-slate-100">{plan.name}</h3>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${plan.badgeColor}`}>
                      {plan.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[32px] mb-6">
                    {plan.tagline}
                  </p>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                        {formatCurrency(price)}
                      </span>
                      <span className="text-xs text-slate-500">{price > 0 ? periodLabel : ""}</span>
                    </div>
                    {billingInterval === "yearly" && price > 0 && (
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
                        Equivalent to {formatCurrency(Math.round(price / 12))}/mo
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 mb-8">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Includes:
                    </p>
                    <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={isCurrent || isLoading}
                  variant={isCurrent ? "outline" : plan.id === "pro" ? "default" : "secondary"}
                  className="w-full py-6 font-semibold shadow-sm text-sm"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Processing...</span>
                    </div>
                  ) : isCurrent ? (
                    "Current Active Plan"
                  ) : plan.id === "free" ? (
                    "Get Started Free"
                  ) : (
                    `Upgrade to ${plan.name}`
                  )}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Feature Matrix Table */}
        <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 sm:p-8 shadow-sm mb-16">
          <h3 className="text-xl font-bold mb-6 text-center">Detailed Feature Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b dark:border-slate-800">
                  <th className="py-3 px-4 text-slate-500 font-semibold w-2/5">Capabilities</th>
                  <th className="py-3 px-4 font-bold text-center w-1/5">Free</th>
                  <th className="py-3 px-4 font-bold text-center text-primary w-1/5">Pro</th>
                  <th className="py-3 px-4 font-bold text-center text-purple-600 dark:text-purple-400 w-1/5">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                <tr>
                  <td className="py-3 px-4 font-medium">Active Resumes Limit</td>
                  <td className="py-3 px-4 text-center">3 Resumes</td>
                  <td className="py-3 px-4 text-center font-semibold">25 Resumes</td>
                  <td className="py-3 px-4 text-center font-semibold text-purple-600 dark:text-purple-400">Unlimited (999)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Template Library</td>
                  <td className="py-3 px-4 text-center">9 Core Templates</td>
                  <td className="py-3 px-4 text-center font-semibold">ALL Templates</td>
                  <td className="py-3 px-4 text-center font-semibold text-purple-600 dark:text-purple-400">ALL Templates + Executive</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Monthly AI Actions</td>
                  <td className="py-3 px-4 text-center">10 Actions</td>
                  <td className="py-3 px-4 text-center font-semibold">100 Actions</td>
                  <td className="py-3 px-4 text-center font-semibold text-purple-600 dark:text-purple-400">1,000 Actions</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">ATS Matcher & Skill Gap</td>
                  <td className="py-3 px-4 text-center text-slate-400">—</td>
                  <td className="py-3 px-4 text-center text-emerald-500 font-bold">Included</td>
                  <td className="py-3 px-4 text-center text-emerald-500 font-bold">Priority Processing</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">PDF & Vector Exports</td>
                  <td className="py-3 px-4 text-center">Standard</td>
                  <td className="py-3 px-4 text-center font-semibold">Priority</td>
                  <td className="py-3 px-4 text-center font-semibold text-purple-600 dark:text-purple-400">Dedicated High Speed</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Note */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-6 bg-slate-100 dark:bg-slate-900 border rounded-xl gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0" />
            <div>
              <p className="font-bold text-slate-900 dark:text-slate-100">Enterprise Payment Security</p>
              <p>Transactions verified via Paystack. Your card data is never stored on our servers.</p>
            </div>
          </div>
          <Link to="/dashboard/billing">
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
              Go to Dashboard Billing <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
