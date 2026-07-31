import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  CreditCard,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Zap,
  Edit,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminSubscriptions() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ subscriptions: [], pagination: { total: 0, totalPages: 1 } });

  // Override Modal
  const [modalSub, setModalSub] = useState(null);
  const [newPlan, setNewPlan] = useState("pro");
  const [reason, setReason] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.getSubscriptions(userEmail, userId, {
        search,
        plan: planFilter,
        status: statusFilter,
        page,
        limit: 10,
      });
      setData(res);
    } catch (err) {
      toast.error(err.message || "Failed to load subscriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchSubscriptions();
  }, [userEmail, userId, search, planFilter, statusFilter, page]);

  const handleAdjustSubscription = async (e) => {
    e.preventDefault();
    if (!modalSub) return;

    setUpdating(true);
    try {
      await AdminApi.adjustSubscription(userEmail, userId, modalSub.userId, newPlan, reason);
      toast.success(`Subscription for ${modalSub.email} updated to ${newPlan.toUpperCase()}.`);
      setModalSub(null);
      setReason("");
      fetchSubscriptions();
    } catch (err) {
      toast.error(err.message || "Adjustment failed");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-400" /> Subscription Tier Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor active Paystack billing subscriptions, plan distribution, and perform manual tier adjustments.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
          Total Subscriptions: <strong className="text-emerald-400">{data.pagination.total || 0}</strong>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by user email or ID..."
              className="pl-9 text-xs bg-slate-950 border-slate-800 text-slate-200 focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto text-xs text-slate-400">
            <span>Plan:</span>
            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg text-xs p-1.5 focus:ring-0"
            >
              <option value="ALL">All Tiers</option>
              <option value="free">FREE</option>
              <option value="pro">PRO</option>
              <option value="premium">PREMIUM</option>
            </select>

            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg text-xs p-1.5 focus:ring-0"
            >
              <option value="ALL">All Statuses</option>
              <option value="active">Active</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Subscriptions Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-3.5 pl-4">User Email</th>
                  <th className="p-3.5">Current Plan</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Billing Cycle</th>
                  <th className="p-3.5">Next Renewal Date</th>
                  <th className="p-3.5 text-right pr-4">Manual Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-400" />
                      Loading subscription records...
                    </td>
                  </tr>
                ) : data.subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No subscription records found matching your filters.
                    </td>
                  </tr>
                ) : (
                  data.subscriptions.map((s) => (
                    <tr key={s.userId} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 pl-4">
                        <div className="font-semibold text-slate-200">{s.email || s.userId}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{s.userId}</div>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            s.planId === "premium"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : s.planId === "pro"
                              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {(s.planId || "free").toUpperCase()}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> {s.status || "active"}
                        </span>
                      </td>

                      <td className="p-3.5 text-slate-300 capitalize">{s.billingInterval || "monthly"}</td>

                      <td className="p-3.5 text-slate-400">
                        {s.nextBillingDate ? new Date(s.nextBillingDate).toLocaleDateString() : "N/A (Free)"}
                      </td>

                      <td className="p-3.5 text-right pr-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setModalSub(s);
                            setNewPlan(s.planId || "free");
                          }}
                          className="h-7 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-slate-800"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1" /> Adjust Tier
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Adjust Plan Modal */}
      {modalSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Adjust Subscription Plan</h3>
                <p className="text-xs text-slate-400">{modalSub.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1 block">Select New Tier:</label>
                <select
                  value={newPlan}
                  onChange={(e) => setNewPlan(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-xs p-2.5 text-slate-200 focus:border-emerald-500"
                >
                  <option value="free">FREE — 3 Resumes, Basic Templates</option>
                  <option value="pro">PRO — KES 1,299/mo (Unlimited Resumes & AI)</option>
                  <option value="premium">PREMIUM — KES 2,499/mo (Priority Support & All Tools)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 mb-1 block">Reason for Override (Audit Log):</label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. VIP comp, support resolution, manual offline payment..."
                  className="text-xs bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setModalSub(null)}
                className="border-slate-800 text-slate-300"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAdjustSubscription}
                disabled={updating}
                className="bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                {updating && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />} Save Subscription Tier
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
