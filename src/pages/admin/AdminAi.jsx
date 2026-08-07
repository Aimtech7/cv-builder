import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  Sparkles,
  Zap,
  TrendingUp,
  DollarSign,
  Loader2,
  ShieldCheck,
  Cpu,
  BarChart2,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminAi() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [loading, setLoading] = useState(true);
  const [aiData, setAiData] = useState(null);

  // Quota Modal State
  const [editingQuotas, setEditingQuotas] = useState(false);
  const [freeQuota, setFreeQuota] = useState(5);
  const [proQuota, setProQuota] = useState(100);
  const [premiumQuota, setPremiumQuota] = useState(500);
  const [savingQuotas, setSavingQuotas] = useState(false);

  const fetchAiAnalytics = async () => {
    setLoading(true);
    try {
      const data = await AdminApi.getAiAnalytics(userEmail, userId);
      setAiData(data);
      if (data?.planQuotas || data?.quotas) {
        const q = data.planQuotas || data.quotas;
        setFreeQuota(q.FREE || 5);
        setProQuota(q.PRO || 100);
        setPremiumQuota(q.PREMIUM || 500);
      }
    } catch (err) {
      toast.error(err.message || "Failed to load AI analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchAiAnalytics();
  }, [userEmail, userId]);

  const handleSaveQuotas = async (e) => {
    e.preventDefault();
    setSavingQuotas(true);
    try {
      await AdminApi.setAiQuotas(userEmail, userId, {
        FREE: parseInt(freeQuota, 10),
        PRO: parseInt(proQuota, 10),
        PREMIUM: parseInt(premiumQuota, 10),
      });
      toast.success("AI plan quotas updated successfully.");
      setEditingQuotas(false);
      fetchAiAnalytics();
    } catch (err) {
      toast.error(err.message || "Failed to update quotas");
    } finally {
      setSavingQuotas(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-400" /> AI Usage Analytics & Quota Controls
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor Gemini API model utilization, token expenditure, cost metrics, and adjust plan quotas.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setEditingQuotas(true)}
          className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
        >
          <Cpu className="w-3.5 h-3.5 mr-1.5" /> Adjust Plan Quotas
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Total AI Requests</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              {aiData?.totalRequests ?? aiData?.totals?.requests ?? 0}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Across all user generations</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Total Tokens Executed</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              {Number(aiData?.totalTokens ?? aiData?.totals?.totalTokens ?? 0).toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Prompt + Response token sum</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Est. API Cost (USD)</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              ${aiData?.estimatedCostUSD ?? aiData?.totals?.estimatedCostUSD ?? "0.00"}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Gemini 2.5 Flash token rate calculation</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Est. Cost (KES)</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">
              KES {aiData?.estimatedCostKES ?? aiData?.totals?.estimatedCostKES ?? 0}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Converted at 1 USD = 130 KES</p>
          </CardContent>
        </Card>
      </div>

      {/* Feature Usage Breakdown & Plan Quota Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">AI Feature Usage Breakdown</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Distribution of AI calls by specific tools.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.isArray(aiData?.featureBreakdown) ? (
              aiData.featureBreakdown.map((item, idx) => (
                <div key={item.feature || idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 capitalize">{item.feature}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-purple-400">{item.requests} calls</span>
                    {item.tokens && (
                      <span className="text-[11px] text-slate-500">{Number(item.tokens).toLocaleString()} tokens</span>
                    )}
                  </div>
                </div>
              ))
            ) : aiData?.featureBreakdown && typeof aiData.featureBreakdown === "object" ? (
              Object.entries(aiData.featureBreakdown).map(([feat, val]) => {
                const requests = typeof val === "object" ? val.requests : val;
                const tokens = typeof val === "object" ? val.tokens : null;
                return (
                  <div key={feat} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 capitalize">{feat.replace(/_/g, " ")}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-purple-400">{requests} calls</span>
                      {tokens && <span className="text-[11px] text-slate-500">{Number(tokens).toLocaleString()} tokens</span>}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500 py-2">No feature breakdown recorded yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">Active Monthly Plan Quotas</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Monthly limits on AI generations enforced per user tier.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">FREE Tier Limit</p>
                <p className="text-[11px] text-slate-400">Per user / month</p>
              </div>
              <span className="font-black text-lg text-slate-300">{aiData?.planQuotas?.FREE || 5} Generations</span>
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-800/40 flex items-center justify-between">
              <div>
                <p className="font-bold text-indigo-200">PRO Tier Limit</p>
                <p className="text-[11px] text-indigo-300/80">Per user / month</p>
              </div>
              <span className="font-black text-lg text-indigo-400">{aiData?.planQuotas?.PRO || 100} Generations</span>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-800/40 flex items-center justify-between">
              <div>
                <p className="font-bold text-amber-200">PREMIUM Tier Limit</p>
                <p className="text-[11px] text-amber-300/80">Per user / month</p>
              </div>
              <span className="font-black text-lg text-amber-400">{aiData?.planQuotas?.PREMIUM || 500} Generations</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Adjust Quotas Modal */}
      {editingQuotas && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Configure Monthly AI Quotas</h3>
                <p className="text-xs text-slate-400">Set generation limits per user account tier</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-slate-400 mb-1 block">FREE Tier Quota (Generations / month):</label>
                <Input
                  type="number"
                  value={freeQuota}
                  onChange={(e) => setFreeQuota(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="font-medium text-slate-400 mb-1 block">PRO Tier Quota (Generations / month):</label>
                <Input
                  type="number"
                  value={proQuota}
                  onChange={(e) => setProQuota(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="font-medium text-slate-400 mb-1 block">PREMIUM Tier Quota (Generations / month):</label>
                <Input
                  type="number"
                  value={premiumQuota}
                  onChange={(e) => setPremiumQuota(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditingQuotas(false)}
                className="border-slate-800 text-slate-300"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveQuotas}
                disabled={savingQuotas}
                className="bg-purple-600 hover:bg-purple-500 text-white"
              >
                {savingQuotas && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />} Save Quota Configuration
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
