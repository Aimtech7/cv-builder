import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  FileCheck2,
  Search,
  Filter,
  ShieldCheck,
  Loader2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminAuditLogs() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ logs: [], pagination: { total: 0, totalPages: 1 } });

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.getAuditLogs(userEmail, userId, {
        action: actionFilter,
        search,
        page,
        limit: 15,
      });
      setData(res);
    } catch (err) {
      toast.error(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchLogs();
  }, [userEmail, userId, search, actionFilter, page]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-indigo-400" /> Platform Security Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Immutable log of all administrative operations, account status toggles, and configuration changes.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
          Total Recorded Actions: <strong className="text-indigo-400">{data.pagination.total || 0}</strong>
        </div>
      </div>

      {/* Filters Toolbar */}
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
              placeholder="Search by target user, admin, or reason..."
              className="pl-9 text-xs bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Action Type:</span>
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg text-xs p-1.5 focus:ring-0"
            >
              <option value="ALL">All Actions</option>
              <option value="USER_SUSPENDED">User Suspended</option>
              <option value="USER_REACTIVATED">User Reactivated</option>
              <option value="SUBSCRIPTION_ADJUSTED">Subscription Adjusted</option>
              <option value="TEMPLATE_UPDATED">Template Updated</option>
              <option value="AI_QUOTAS_UPDATED">AI Quotas Updated</option>
              <option value="SETTINGS_UPDATED">Settings Updated</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-3.5 pl-4">Timestamp</th>
                  <th className="p-3.5">Action Executed</th>
                  <th className="p-3.5">Admin Account</th>
                  <th className="p-3.5">Target / Resource</th>
                  <th className="p-3.5 pr-4">Audit Note / Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-400" />
                      Loading security audit trail...
                    </td>
                  </tr>
                ) : data.logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      No administrative audit log entries found.
                    </td>
                  </tr>
                ) : (
                  data.logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 pl-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            log.action.includes("SUSPENDED")
                              ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                              : log.action.includes("REACTIVATED")
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>

                      <td className="p-3.5 text-slate-300 font-medium">{log.adminEmail}</td>

                      <td className="p-3.5 font-semibold text-slate-200">{log.targetUserId || "System"}</td>

                      <td className="p-3.5 pr-4 text-slate-400 max-w-md truncate">
                        {log.details ? JSON.stringify(log.details) : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {data.pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-8 border-slate-800 bg-slate-950 text-slate-300"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-8 border-slate-800 bg-slate-950 text-slate-300"
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
