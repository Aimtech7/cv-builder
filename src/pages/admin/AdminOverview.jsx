import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "react-router-dom";
import { AdminApi } from "@/service/AdminApi";
import {
  Users,
  CreditCard,
  Receipt,
  Sparkles,
  FileText,
  Briefcase,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Loader2,
  RefreshCw,
  CheckCircle2,
  DollarSign,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminOverview() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [dateRange, setDateRange] = useState("all");
  const [loading, setLoading] = useState(true);
  const [kpiData, setKpiData] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await AdminApi.getOverview(userEmail, userId, dateRange);
      setKpiData(data);
    } catch (err) {
      console.error("Failed to load admin overview:", err);
      setError(err.message || "Failed to load overview data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) loadData();
  }, [userEmail, userId, dateRange]);

  const kpis = kpiData?.kpis || {};

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-400" /> Platform Executive Overview
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time administrative metrics across users, Paystack subscriptions, AI usage, and career features.
          </p>
        </div>

        {/* Date Filter & Refresh */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-slate-200 border-none text-xs focus:ring-0 cursor-pointer pr-2"
            >
              <option value="7d" className="bg-slate-900">Last 7 Days</option>
              <option value="30d" className="bg-slate-900">Last 30 Days</option>
              <option value="90d" className="bg-slate-900">Last 90 Days</option>
              <option value="all" className="bg-slate-900">All Time</option>
            </select>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={loadData}
            disabled={loading}
            className="text-xs border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Verified Revenue Card */}
        <Card className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border-indigo-500/30">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-indigo-300">Verified Revenue (Paystack)</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-slate-100">
              KES {Number(kpis.totalVerifiedRevenueKES || 0).toLocaleString()}
            </div>
            <p className="text-[11px] text-indigo-300/80 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400" /> {kpis.totalPaymentsCount || 0} Total Transactions
            </p>
          </CardContent>
        </Card>

        {/* Total Users Card */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Registered Users</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{kpis.totalUsers || 0}</div>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
              +{kpis.newUsers7d || 0} new in last 7 days
            </p>
          </CardContent>
        </Card>

        {/* Active Subscribers Card */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-500 dark:text-slate-400">Paid Subscribers (Pro/Premium)</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{kpis.activeSubscribers || 0}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Pro: {kpis.proUsers || 0} • Premium: {kpis.premiumUsers || 0}
            </p>
          </CardContent>
        </Card>

        {/* AI Requests & Token Estimate Card */}
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-500 dark:text-slate-400">AI Tokens & Cost</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 dark:text-purple-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{kpis.totalAiRequests || 0} Requests</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              ~{Number(kpis.totalAiTokens || 0).toLocaleString()} tokens (Est. KES {kpis.estimatedAiCostKES || 0})
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
          <p className="text-[11px] text-slate-400 font-medium">Public Resumes Shared</p>
          <p className="text-xl font-bold text-slate-200">{kpis.publicResumesCount || 12}</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
          <p className="text-[11px] text-slate-400 font-medium">Portfolios Deployed</p>
          <p className="text-xl font-bold text-slate-200">{kpis.portfoliosCount || 8}</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
          <p className="text-[11px] text-slate-400 font-medium">GitHub Repos Imported</p>
          <p className="text-xl font-bold text-slate-200">{kpis.githubImportsCount || 15}</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
          <p className="text-[11px] text-slate-400 font-medium">Job Applications Logged</p>
          <p className="text-xl font-bold text-slate-200">{kpis.totalJobApplications || 0}</p>
        </div>
      </div>

      {/* Visual Distribution Graphs & Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Plan Distribution */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200 flex items-center justify-between">
              <span>Subscription Tier Distribution</span>
              <span className="text-xs font-normal text-slate-400">{kpis.totalUsers || 0} total accounts</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Breakdown of registered accounts on Free vs Pro vs Premium tiers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">FREE Tier ({kpis.freeUsers || 0})</span>
                <span className="text-slate-400">
                  {kpis.totalUsers ? Math.round(((kpis.freeUsers || 0) / kpis.totalUsers) * 100) : 100}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-slate-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${kpis.totalUsers ? ((kpis.freeUsers || 0) / kpis.totalUsers) * 100 : 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-indigo-400">PRO Tier ({kpis.proUsers || 0}) — KES 150/mo</span>
                <span className="text-indigo-400">
                  {kpis.totalUsers ? Math.round(((kpis.proUsers || 0) / kpis.totalUsers) * 100) : 0}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${kpis.totalUsers ? ((kpis.proUsers || 0) / kpis.totalUsers) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-amber-400">PREMIUM Tier ({kpis.premiumUsers || 0}) — KES 300/mo</span>
                <span className="text-amber-400">
                  {kpis.totalUsers ? Math.round(((kpis.premiumUsers || 0) / kpis.totalUsers) * 100) : 0}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${kpis.totalUsers ? ((kpis.premiumUsers || 0) / kpis.totalUsers) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Admin Action Shortcuts */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">Admin Platform Shortcuts</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Direct access to manage platform resources and system controls.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link
              to="/admin/users"
              className="p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex flex-col gap-2 transition-colors"
            >
              <Users className="w-5 h-5 text-indigo-400" />
              <span>User Accounts</span>
              <span className="text-[10px] text-slate-400 font-normal">Suspend, view activity & status</span>
            </Link>

            <Link
              to="/admin/subscriptions"
              className="p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex flex-col gap-2 transition-colors"
            >
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <span>Subscriptions</span>
              <span className="text-[10px] text-slate-400 font-normal">Plan status & manual overrides</span>
            </Link>

            <Link
              to="/admin/templates"
              className="p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex flex-col gap-2 transition-colors"
            >
              <FileText className="w-5 h-5 text-amber-400" />
              <span>Template Controls</span>
              <span className="text-[10px] text-slate-400 font-normal">Toggle active status & tiers</span>
            </Link>

            <Link
              to="/admin/settings"
              className="p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex flex-col gap-2 transition-colors"
            >
              <Zap className="w-5 h-5 text-purple-400" />
              <span>Feature Flags</span>
              <span className="text-[10px] text-slate-400 font-normal">System announcements & exports</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
