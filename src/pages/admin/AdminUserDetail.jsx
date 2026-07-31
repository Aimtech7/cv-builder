import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  Users,
  ArrowLeft,
  CreditCard,
  Briefcase,
  FileText,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Loader2,
  Receipt,
  UserCheck,
  UserX,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminUserDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUserDetail = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await AdminApi.getUserDetail(userEmail, userId, id);
      setUserDetail(data);
    } catch (err) {
      setError(err.message || "Failed to load user detail");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail && id) loadUserDetail();
  }, [userEmail, userId, id]);

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-indigo-400" />
        <p className="text-xs font-semibold">Loading user details...</p>
      </div>
    );
  }

  if (error || !userDetail) {
    return (
      <div className="space-y-4 text-slate-200">
        <Link to="/admin/users">
          <Button size="sm" variant="outline" className="border-slate-800 text-slate-300">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Users
          </Button>
        </Link>
        <Card className="bg-slate-900 border-rose-900/50 p-6 text-center">
          <p className="text-xs text-rose-400 font-medium">{error || "User record not found"}</p>
        </Card>
      </div>
    );
  }

  const { user: profile, subscription, payments, activityCounts, recentApplications, recentCoverLetters } = userDetail;
  const isSuspended = profile.status === "SUSPENDED";

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/users">
            <Button size="sm" variant="outline" className="border-slate-800 text-slate-300 bg-slate-900">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              {profile.name}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isSuspended ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                {profile.status}
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">{profile.email} • ID: {profile.id}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-xl bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            Plan: {profile.plan}
          </span>
        </div>
      </div>

      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Job Applications</p>
              <p className="text-2xl font-bold text-slate-100">{activityCounts.applications}</p>
            </div>
            <Briefcase className="w-8 h-8 text-blue-400/50" />
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Cover Letters</p>
              <p className="text-2xl font-bold text-slate-100">{activityCounts.coverLetters}</p>
            </div>
            <FileText className="w-8 h-8 text-indigo-400/50" />
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Interview Preps</p>
              <p className="text-2xl font-bold text-slate-100">{activityCounts.interviewPreps}</p>
            </div>
            <Clock className="w-8 h-8 text-amber-400/50" />
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">AI Operations</p>
              <p className="text-2xl font-bold text-slate-100">{activityCounts.aiUsageCount}</p>
            </div>
            <Sparkles className="w-8 h-8 text-purple-400/50" />
          </CardContent>
        </Card>
      </div>

      {/* Subscription & Payments Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-indigo-400" /> Active Subscription Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Current Plan:</span>
              <span className="font-bold text-slate-100">{subscription?.planId?.toUpperCase() || "FREE"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Subscription Status:</span>
              <span className="font-bold text-emerald-400">{subscription?.status || "ACTIVE"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Billing Interval:</span>
              <span className="capitalize">{subscription?.billingInterval || "Monthly"}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Member Since:</span>
              <span>{new Date(profile.createdAt).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" /> Payment History (Paystack)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {payments && payments.length > 0 ? (
              <div className="space-y-2 text-xs">
                {payments.map((p) => (
                  <div key={p.id || p.reference} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="font-mono font-bold text-slate-200 text-[11px]">{p.reference}</p>
                      <p className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-400">KES {p.amount}</p>
                      <span className="text-[10px] text-slate-400">{p.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-4">No verified payment transactions recorded for this account.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
