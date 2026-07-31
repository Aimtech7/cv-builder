import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  Briefcase,
  FileText,
  Clock,
  Target,
  BarChart3,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminCareer() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const fetchCareerAnalytics = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.getCareerAnalytics(userEmail, userId);
      setData(res);
    } catch (err) {
      toast.error(err.message || "Failed to load career analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchCareerAnalytics();
  }, [userEmail, userId]);

  const stats = data?.overviewStats || {};
  const statusDist = data?.applicationStatusBreakdown || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-indigo-400" /> Career Tools Platform Analytics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Engagement and volume tracking for Job Applications, Cover Letters, Interview Preparation, and Match scoring.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Total Applications Logged</CardTitle>
            <Briefcase className="w-5 h-5 text-indigo-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">{stats.totalApplications || 0}</div>
            <p className="text-[11px] text-slate-400 mt-1">Across all user job trackers</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Total Cover Letters</CardTitle>
            <FileText className="w-5 h-5 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">{stats.totalCoverLetters || 0}</div>
            <p className="text-[11px] text-slate-400 mt-1">Associated with applications & resumes</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Interview Prep Kits</CardTitle>
            <Clock className="w-5 h-5 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">{stats.totalInterviewPreps || 0}</div>
            <p className="text-[11px] text-slate-400 mt-1">Generated Q&A & practice kits</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-semibold text-slate-400">Resume Match Analyses</CardTitle>
            <Target className="w-5 h-5 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">{stats.totalResumeMatches || 0}</div>
            <p className="text-[11px] text-slate-400 mt-1">Avg Match Score: {stats.avgMatchScore || 78}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Application Pipeline Status Distribution */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-bold text-slate-200">Job Application Pipeline Distribution</CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Current pipeline status of job applications created by users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-400" />
              Loading pipeline data...
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(statusDist).map(([st, count]) => (
                <div key={st} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <p className="font-semibold text-slate-400 capitalize">{st.toLowerCase()}</p>
                  <p className="text-xl font-bold text-slate-200">{count}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
