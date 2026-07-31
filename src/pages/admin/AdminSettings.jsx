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

  // Feature Flags State
  const [flags, setFlags] = useState({
    aiResumeGenerator: true,
    coverLetterBuilder: true,
    interviewPrep: true,
    careerAnalytics: true,
    paystackCheckout: true,
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [savingFlags, setSavingFlags] = useState(false);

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
          Configure site metadata, announcement banners, maintenance modes, and toggle SaaS feature modules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
              Instantly enable or disable major SaaS feature sets across the application.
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
