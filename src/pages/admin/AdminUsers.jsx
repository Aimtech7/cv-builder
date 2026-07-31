import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "react-router-dom";
import { AdminApi } from "@/service/AdminApi";
import {
  Users,
  Search,
  Filter,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  UserX,
  UserCheck,
  Crown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminUsers() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ users: [], pagination: { total: 0, totalPages: 1 } });

  // Suspension Modal State
  const [modalUser, setModalUser] = useState(null);
  const [suspendReason, setSuspendReason] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.getUsers(userEmail, userId, {
        search,
        status: statusFilter,
        plan: planFilter,
        page,
        limit: 10,
      });
      setData(res);
    } catch (err) {
      toast.error(err.message || "Failed to load users list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchUsers();
  }, [userEmail, userId, search, statusFilter, planFilter, page]);

  const handleToggleStatus = async (e) => {
    e.preventDefault();
    if (!modalUser) return;

    setUpdating(true);
    try {
      const newStatus = modalUser.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
      await AdminApi.setUserStatus(userEmail, userId, modalUser.id, newStatus, suspendReason);
      toast.success(
        `User ${modalUser.email} has been ${newStatus === "SUSPENDED" ? "suspended" : "reactivated"}.`
      );
      setModalUser(null);
      setSuspendReason("");
      fetchUsers();
    } catch (err) {
      toast.error(err.message || "Action failed");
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
            <Users className="w-6 h-6 text-indigo-400" /> User Accounts Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            View registered user accounts, subscription tiers, activity metrics, and status controls.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
          Total Users: <strong className="text-indigo-400">{data.pagination.total || 0}</strong>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, or user ID..."
              className="pl-9 text-xs bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex items-center gap-3 w-full md:w-auto">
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
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Plan:</span>
              <select
                value={planFilter}
                onChange={(e) => {
                  setPlanFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg text-xs p-1.5 focus:ring-0"
              >
                <option value="ALL">All Plans</option>
                <option value="FREE">FREE</option>
                <option value="PRO">PRO</option>
                <option value="PREMIUM">PREMIUM</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-3.5 pl-4">User</th>
                  <th className="p-3.5">Account Status</th>
                  <th className="p-3.5">Plan Tier</th>
                  <th className="p-3.5 text-center">Applications</th>
                  <th className="p-3.5 text-center">Cover Letters</th>
                  <th className="p-3.5">Joined</th>
                  <th className="p-3.5 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-400" />
                      Loading user records...
                    </td>
                  </tr>
                ) : data.users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No user accounts found matching your filters.
                    </td>
                  </tr>
                ) : (
                  data.users.map((u) => {
                    const isAdminUser = u.email === "austinemakwaka254@gmail.com" || u.id.includes("admin");
                    const isSuspended = u.status === "SUSPENDED";

                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5 pl-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-200">
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                                {u.name}
                                {isAdminUser && (
                                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-1.5 py-0.2 rounded border border-indigo-500/30">
                                    ADMIN
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400">{u.email}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5">
                          {isSuspended ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                              <XCircle className="w-3 h-3" /> Suspended
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          )}
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                              u.plan === "PREMIUM"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : u.plan === "PRO"
                                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {u.plan}
                          </span>
                        </td>

                        <td className="p-3.5 text-center font-semibold text-slate-300">
                          {u.applicationsCount || 0}
                        </td>

                        <td className="p-3.5 text-center font-semibold text-slate-300">
                          {u.coverLettersCount || 0}
                        </td>

                        <td className="p-3.5 text-slate-400 text-[11px]">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>

                        <td className="p-3.5 text-right pr-4 space-x-2">
                          <Link to={`/admin/users/${u.id}`}>
                            <Button size="sm" variant="ghost" className="h-7 text-xs text-indigo-400 hover:text-indigo-300 hover:bg-slate-800">
                              <Eye className="w-3.5 h-3.5 mr-1" /> Detail
                            </Button>
                          </Link>

                          {!isAdminUser && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setModalUser(u)}
                              className={`h-7 text-xs ${
                                isSuspended
                                  ? "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/30"
                                  : "text-rose-400 hover:text-rose-300 hover:bg-rose-950/30"
                              }`}
                            >
                              {isSuspended ? (
                                <>
                                  <UserCheck className="w-3.5 h-3.5 mr-1" /> Reactivate
                                </>
                              ) : (
                                <>
                                  <UserX className="w-3.5 h-3.5 mr-1" /> Suspend
                                </>
                              )}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })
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

      {/* Suspension / Reactivation Modal */}
      {modalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  modalUser.status === "SUSPENDED" ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">
                  {modalUser.status === "SUSPENDED" ? "Reactivate User Account" : "Suspend User Account"}
                </h3>
                <p className="text-xs text-slate-400">{modalUser.email}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {modalUser.status === "SUSPENDED"
                ? "Reactivating this account will restore full access to protected SaaS features and resume generation."
                : "Suspended users are blocked from generating AI resumes, managing applications, or accessing pro features."}
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Audit Log Reason / Note (Optional):</label>
              <Input
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="e.g. Terms violation, requested pause, payment inquiry..."
                className="text-xs bg-slate-950 border-slate-800 text-slate-200"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setModalUser(null)}
                className="border-slate-800 text-slate-300"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleToggleStatus}
                disabled={updating}
                className={modalUser.status === "SUSPENDED" ? "bg-emerald-600 hover:bg-emerald-500 text-white" : "bg-rose-600 hover:bg-rose-500 text-white"}
              >
                {updating && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                Confirm {modalUser.status === "SUSPENDED" ? "Reactivation" : "Suspension"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
