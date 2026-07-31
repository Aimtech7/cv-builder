import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  TrendingUp,
  Users,
  CreditCard,
  Sparkles,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminAnalytics() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const overview = await AdminApi.getOverview(userEmail, userId, "all");
      setData(overview);
    } catch (err) {
      toast.error(err.message || "Failed to load platform report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) loadData();
  }, [userEmail, userId]);

  const exportCsv = (type) => {
    const url = AdminApi.getExportUrl(userEmail, userId, type);
    window.open(url, "_blank");
    toast.success(`Exporting ${type.toUpperCase()} data as CSV...`);
  };

  const kpis = data?.kpis || {};

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" /> Platform Intelligence & CSV Exports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Executive performance analytics, user conversion metrics, and raw CSV data export engine.
          </p>
        </div>
      </div>

      {/* CSV Export Tools Grid */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Administrative CSV Data Exports
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Download full system data tables for offsite auditing, accounting, and compliance reporting.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Button
            onClick={() => exportCsv("users")}
            variant="outline"
            className="h-16 flex flex-col items-start p-3 bg-slate-950 border-slate-800 hover:bg-slate-800 text-left"
          >
            <div className="flex items-center justify-between w-full text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-blue-400" /> Users Export</span>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <span className="text-[10px] text-slate-400 font-normal mt-1">Full user list, statuses & plan tiers</span>
          </Button>

          <Button
            onClick={() => exportCsv("subscriptions")}
            variant="outline"
            className="h-16 flex flex-col items-start p-3 bg-slate-950 border-slate-800 hover:bg-slate-800 text-left"
          >
            <div className="flex items-center justify-between w-full text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-emerald-400" /> Subscriptions</span>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <span className="text-[10px] text-slate-400 font-normal mt-1">Active subscriptions & renewal dates</span>
          </Button>

          <Button
            onClick={() => exportCsv("payments")}
            variant="outline"
            className="h-16 flex flex-col items-start p-3 bg-slate-950 border-slate-800 hover:bg-slate-800 text-left"
          >
            <div className="flex items-center justify-between w-full text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> Paystack Payments</span>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <span className="text-[10px] text-slate-400 font-normal mt-1">Verified transaction records in KES</span>
          </Button>

          <Button
            onClick={() => exportCsv("audit_logs")}
            variant="outline"
            className="h-16 flex flex-col items-start p-3 bg-slate-950 border-slate-800 hover:bg-slate-800 text-left"
          >
            <div className="flex items-center justify-between w-full text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Audit Trail</span>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <span className="text-[10px] text-slate-400 font-normal mt-1">Security & admin action audit log</span>
          </Button>
        </CardContent>
      </Card>

      {/* Summary Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-200 text-xs">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">Free to Paid Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-black text-indigo-400">
              {kpis.totalUsers
                ? ((kpis.activeSubscribers / kpis.totalUsers) * 100).toFixed(1)
                : 0}
              %
            </div>
            <p className="text-slate-400 text-[11px]">
              {kpis.activeSubscribers || 0} paid subscribers out of {kpis.totalUsers || 0} registered accounts.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">Average Revenue Per User (ARPU)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-black text-emerald-400">
              KES{" "}
              {kpis.totalUsers
                ? Math.round(kpis.totalVerifiedRevenueKES / kpis.totalUsers)
                : 0}
            </div>
            <p className="text-slate-400 text-[11px]">Calculated over total registered user base.</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200">Average AI Calls Per User</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-black text-purple-400">
              {kpis.totalUsers
                ? (kpis.totalAiRequests / kpis.totalUsers).toFixed(1)
                : 0}
            </div>
            <p className="text-slate-400 text-[11px]">AI generations per active account.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
