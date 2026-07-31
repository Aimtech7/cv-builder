import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  Receipt,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Loader2,
  DollarSign,
  TrendingUp,
  CreditCard,
  Building2,
  Smartphone,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminPayments() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ payments: [], pagination: { total: 0, totalPages: 1 }, totalVerifiedRevenueKES: 0 });

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.getPayments(userEmail, userId, {
        search,
        status: statusFilter,
        page,
        limit: 10,
      });
      setData(res);
    } catch (err) {
      toast.error(err.message || "Failed to load payment records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchPayments();
  }, [userEmail, userId, search, statusFilter, page]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <Receipt className="w-6 h-6 text-indigo-400" /> Paystack Payments & Revenue Monitoring
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track verified payment gateway transactions, payment channels (Card, M-Pesa), and revenue health.
          </p>
        </div>

        <Card className="bg-gradient-to-r from-indigo-950/80 to-slate-900 border-indigo-500/30 px-4 py-2 text-right">
          <p className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider">Total Verified Revenue</p>
          <p className="text-xl font-black text-slate-100">
            KES {Number(data.totalVerifiedRevenueKES || 0).toLocaleString()}
          </p>
        </Card>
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
              placeholder="Search by reference, email, or plan..."
              className="pl-9 text-xs bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg text-xs p-1.5 focus:ring-0"
            >
              <option value="ALL">All Payments</option>
              <option value="success">Successful</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-3.5 pl-4">Transaction Reference</th>
                  <th className="p-3.5">Customer Email</th>
                  <th className="p-3.5">Plan Purchased</th>
                  <th className="p-3.5">Amount (KES)</th>
                  <th className="p-3.5">Channel</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right pr-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-400" />
                      Loading Paystack payment records...
                    </td>
                  </tr>
                ) : data.payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.payments.map((p) => {
                    const isSuccess = p.status === "success";
                    return (
                      <tr key={p.id || p.reference} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5 pl-4 font-mono font-bold text-indigo-300">
                          {p.reference}
                        </td>

                        <td className="p-3.5 text-slate-200">{p.email || p.userId}</td>

                        <td className="p-3.5">
                          <span className="font-bold text-slate-300 uppercase">{p.planId}</span>
                        </td>

                        <td className="p-3.5 font-bold text-emerald-400 text-sm">
                          KES {Number(p.amount || 0).toLocaleString()}
                        </td>

                        <td className="p-3.5 text-slate-400 capitalize">
                          {p.channel === "card" ? (
                            <span className="flex items-center gap-1"><CreditCard className="w-3.5 h-3.5 text-blue-400" /> Card</span>
                          ) : p.channel === "mobile_money" || p.channel === "mpesa" ? (
                            <span className="flex items-center gap-1"><Smartphone className="w-3.5 h-3.5 text-emerald-400" /> M-Pesa</span>
                          ) : (
                            <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-slate-400" /> Bank / Paystack</span>
                          )}
                        </td>

                        <td className="p-3.5">
                          {isSuccess ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                              <XCircle className="w-3 h-3" /> {p.status}
                            </span>
                          )}
                        </td>

                        <td className="p-3.5 text-right pr-4 text-slate-400">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
