import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  Settings,
  ShieldCheck,
  Zap,
  Megaphone,
  AlertTriangle,
  Loader2,
  Save,
  CheckCircle2,
  CreditCard,
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminSettings() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [loading, setLoading] = useState(true);

  // Platform Settings State
  const [siteName, setSiteName] = useState("AimnexTech AI CV Builder");
  const [supportEmail, setSupportEmail] = useState("support@aimnextech.com");
  const [currency, setCurrency] = useState("KES");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementActive, setAnnouncementActive] = useState(false);

  // Paystack Billing Variables State
  const [paystackSecretKey, setPaystackSecretKey] = useState("");
  const [paystackPublicKey, setPaystackPublicKey] = useState("");
  const [paystackWebhookSecret, setPaystackWebhookSecret] = useState("");
  const [paystackCurrency, setPaystackCurrency] = useState("KES");
  const [paystackPlanProMonthly, setPaystackPlanProMonthly] = useState("");
  const [paystackPlanProYearly, setPaystackPlanProYearly] = useState("");
  const [paystackPlanPremiumMonthly, setPaystackPlanPremiumMonthly] = useState("");
  const [paystackPlanPremiumYearly, setPaystackPlanPremiumYearly] = useState("");

  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState(false);

  // Feature Flags State
  const [flags, setFlags] = useState({
    aiResumeGenerator: true,
    coverLetterBuilder: true,
    interviewPrep: true,
    careerAnalytics: true,
    paystackCheckout: true,
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPaystack, setSavingPaystack] = useState(false);
  const [savingFlags, setSavingFlags] = useState(false);

  const webhookUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.host}/api/billing/webhook/paystack` : "";

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await AdminApi.getSettings(userEmail, userId);
      if (data?.settings) {
        const s = data.settings;
        setSiteName(s.siteName || "AimnexTech AI CV Builder");
        setSupportEmail(s.supportEmail || "support@aimnextech.com");
        setCurrency(s.currency || "KES");
        setMaintenanceMode(!!s.maintenanceMode);
        setAnnouncementText(s.announcementBanner?.text || "");
        setAnnouncementActive(!!s.announcementBanner?.active);

        if (s.paystack) {
          const ps = s.paystack;
          setPaystackSecretKey(ps.secretKey || "");
          setPaystackPublicKey(ps.publicKey || "");
          setPaystackWebhookSecret(ps.webhookSecret || "");
          setPaystackCurrency(ps.currency || "KES");
          setPaystackPlanProMonthly(ps.planProMonthly || "");
          setPaystackPlanProYearly(ps.planProYearly || "");
          setPaystackPlanPremiumMonthly(ps.planPremiumMonthly || "");
          setPaystackPlanPremiumYearly(ps.planPremiumYearly || "");
        }
      }
      if (data?.featureFlags) {
        setFlags(data.featureFlags);
      }
    } catch (err) {
      toast.error(err.message || "Failed to load system settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userEmail, userId]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await AdminApi.updateSettings(userEmail, userId, {
        siteName,
        supportEmail,
        currency,
        maintenanceMode,
        announcementBanner: {
          text: announcementText,
          active: announcementActive,
        },
      });
      toast.success("System platform settings saved.");
    } catch (err) {
      toast.error(err.message || "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSavePaystack = async (e) => {
    e.preventDefault();
    setSavingPaystack(true);
    try {
      await AdminApi.updateSettings(userEmail, userId, {
        paystack: {
          secretKey: paystackSecretKey.trim(),
          publicKey: paystackPublicKey.trim(),
          webhookSecret: paystackWebhookSecret.trim(),
          currency: paystackCurrency.trim().toUpperCase() || "KES",
          planProMonthly: paystackPlanProMonthly.trim(),
          planProYearly: paystackPlanProYearly.trim(),
          planPremiumMonthly: paystackPlanPremiumMonthly.trim(),
          planPremiumYearly: paystackPlanPremiumYearly.trim(),
        },
      });
      toast.success("Paystack environment variables & billing settings updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to save Paystack settings");
    } finally {
      setSavingPaystack(false);
    }
  };

  const handleCopyWebhookUrl = () => {
    if (webhookUrl) {
      navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhookUrl(true);
      toast.success("Paystack Webhook URL copied to clipboard");
      setTimeout(() => setCopiedWebhookUrl(false), 3000);
    }
  };

  const handleToggleFlag = async (flagKey, newValue) => {
    const updatedFlags = { ...flags, [flagKey]: newValue };
    setFlags(updatedFlags);
    try {
      await AdminApi.updateFeatureFlags(userEmail, userId, updatedFlags);
      toast.success(`Feature flag '${flagKey}' updated.`);
    } catch (err) {
      toast.error("Failed to update feature flag");
      fetchSettings(); // Revert
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-400" /> Platform System Settings & Feature Flags
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure site metadata, announcement banners, maintenance modes, and toggle feature modules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Paystack API & SaaS Billing Credentials Card */}
        <Card className="bg-slate-900 border-slate-800 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" /> Paystack Billing & API Variables
              </CardTitle>
              <CardDescription className="text-xs text-slate-400">
                Configure live & test Paystack API keys, webhook signing secrets, billing currency, and plan codes.
              </CardDescription>
            </div>
            <div>
              {paystackSecretKey.startsWith("sk_live_") ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> LIVE MODE
                </span>
              ) : paystackSecretKey.startsWith("sk_test_") ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> TEST MODE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                  NOT CONFIGURED
                </span>
              )}
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSavePaystack} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Secret Key */}
                <div>
                  <label className="font-semibold text-slate-300 mb-1 flex items-center justify-between">
                    <span>
                      Paystack Secret Key <span className="text-[10px] text-slate-400 font-mono">(PAYSTACK_SECRET_KEY)</span>:
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSecretKey(!showSecretKey)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                    >
                      {showSecretKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      {showSecretKey ? "Hide" : "Show"}
                    </button>
                  </label>
                  <Input
                    type={showSecretKey ? "text" : "password"}
                    value={paystackSecretKey}
                    onChange={(e) => setPaystackSecretKey(e.target.value)}
                    placeholder="sk_test_... or sk_live_..."
                    className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Server-side Secret Key (sk_test_... or sk_live_...) used to initialize & verify transactions.</p>
                </div>

                {/* Public Key */}
                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">
                    Paystack Public / Publishable Key <span className="text-[10px] text-slate-400 font-mono">(VITE_PAYSTACK_PUBLIC_KEY)</span>:
                  </label>
                  <Input
                    type="text"
                    value={paystackPublicKey}
                    onChange={(e) => setPaystackPublicKey(e.target.value)}
                    placeholder="pk_test_... or pk_live_..."
                    className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Client-side Public Key (pk_test_... or pk_live_...) for Paystack Inline Popup Checkout.</p>
                </div>

                {/* Webhook Secret */}
                <div>
                  <label className="font-semibold text-slate-300 mb-1 flex items-center justify-between">
                    <span>PAYSTACK_WEBHOOK_SECRET:</span>
                    <button
                      type="button"
                      onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                    >
                      {showWebhookSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      {showWebhookSecret ? "Hide" : "Show"}
                    </button>
                  </label>
                  <Input
                    type={showWebhookSecret ? "text" : "password"}
                    value={paystackWebhookSecret}
                    onChange={(e) => setPaystackWebhookSecret(e.target.value)}
                    placeholder="Defaults to PAYSTACK_SECRET_KEY if empty"
                    className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Secret used to verify HMAC SHA512 signatures on webhook events.</p>
                </div>

                {/* Currency Code */}
                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">PAYSTACK_CURRENCY:</label>
                  <Input
                    type="text"
                    value={paystackCurrency}
                    onChange={(e) => setPaystackCurrency(e.target.value)}
                    placeholder="KES, NGN, USD, GHS, ZAR"
                    className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs uppercase"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">3-letter ISO code (e.g., KES for Kenya, NGN for Nigeria, USD).</p>
                </div>
              </div>

              {/* Paystack Webhook URL Quick Copy */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-300 text-[11px] flex items-center gap-1.5">
                    Paystack Webhook Callback Endpoint URL:
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyWebhookUrl}
                    className="h-7 text-[11px] bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                  >
                    {copiedWebhookUrl ? <Check className="w-3 h-3 text-emerald-400 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                    {copiedWebhookUrl ? "Copied" : "Copy Endpoint"}
                  </Button>
                </div>
                <div className="p-2 rounded bg-slate-900 font-mono text-[11px] text-emerald-400 border border-slate-800 break-all select-all">
                  {webhookUrl}
                </div>
                <p className="text-[10px] text-slate-500">
                  Add this Webhook URL under <a href="https://dashboard.paystack.com/#/settings/developer" target="_blank" rel="noreferrer" className="text-indigo-400 underline inline-flex items-center gap-0.5">Paystack Dashboard &gt; Developer Settings &gt; Webhooks <ExternalLink className="w-2.5 h-2.5" /></a> to automatically process charge events.
                </p>
              </div>

              {/* Paystack Optional Plan Codes */}
              <div className="pt-3 border-t border-slate-800">
                <h4 className="font-bold text-slate-300 mb-2 text-xs">Paystack Subscription Plan Codes (Optional)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">Pro Plan (Monthly Code):</label>
                    <Input
                      value={paystackPlanProMonthly}
                      onChange={(e) => setPaystackPlanProMonthly(e.target.value)}
                      placeholder="e.g. PLN_x1y2z3a4"
                      className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">Pro Plan (Yearly Code):</label>
                    <Input
                      value={paystackPlanProYearly}
                      onChange={(e) => setPaystackPlanProYearly(e.target.value)}
                      placeholder="e.g. PLN_b5c6d7e8"
                      className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">Premium Plan (Monthly Code):</label>
                    <Input
                      value={paystackPlanPremiumMonthly}
                      onChange={(e) => setPaystackPlanPremiumMonthly(e.target.value)}
                      placeholder="e.g. PLN_f9g0h1i2"
                      className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">Premium Plan (Yearly Code):</label>
                    <Input
                      value={paystackPlanPremiumYearly}
                      onChange={(e) => setPaystackPlanPremiumYearly(e.target.value)}
                      placeholder="e.g. PLN_j3k4l5m6"
                      className="bg-slate-950 border-slate-800 text-slate-200 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={savingPaystack}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold mt-2"
              >
                {savingPaystack && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />} Save Paystack Configuration
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* General Settings */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">General Platform Configuration</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Site brand information and user-facing notifications.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Platform Brand Name:</label>
                <Input
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Support Email:</label>
                <Input
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Default Currency Code:</label>
                <Input
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div>
                    <p className="font-bold text-slate-200 flex items-center gap-1.5">
                      <Megaphone className="w-3.5 h-3.5 text-amber-400" /> System Announcement Banner
                    </p>
                    <p className="text-[10px] text-slate-400">Display global notice on user dashboards</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={announcementActive}
                    onChange={(e) => setAnnouncementActive(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-0 cursor-pointer"
                  />
                </div>

                {announcementActive && (
                  <Input
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    placeholder="e.g. Scheduled maintenance at 2 AM UTC..."
                    className="bg-slate-950 border-slate-800 text-slate-200"
                  />
                )}
              </div>

              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between p-3 rounded-xl bg-rose-950/30 border border-rose-900/50">
                  <div>
                    <p className="font-bold text-rose-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Maintenance Mode
                    </p>
                    <p className="text-[10px] text-rose-300/80">Restrict user app access during upgrades</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={maintenanceMode}
                    onChange={(e) => setMaintenanceMode(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-500 focus:ring-0 cursor-pointer"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={savingSettings}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
              >
                {savingSettings && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />} Save System Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Feature Flags Module Toggles */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-400" /> Platform Feature Modules (Flags)
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Instantly enable or disable major feature sets across the application.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {Object.entries(flags).map(([flagKey, isEnabled]) => (
              <div
                key={flagKey}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-slate-200 capitalize">
                    {flagKey.replace(/([A-Z])/g, " $1").trim()}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Module status: {isEnabled ? "Active for users" : "Disabled"}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={!!isEnabled}
                  onChange={(e) => handleToggleFlag(flagKey, e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-500 focus:ring-0 cursor-pointer"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
