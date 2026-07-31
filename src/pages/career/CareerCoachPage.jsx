import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, CheckCircle2, TrendingUp, ShieldCheck, Target, Lightbulb, ArrowRight, Award } from 'lucide-react';
import { toast } from 'sonner';
import { useUser } from '@clerk/react';
import GlobalApi from '@/../service/GlobalApi';

export default function CareerCoachPage() {
  const { user } = useUser();

  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [coachData, setCoachData] = useState(null);

  useEffect(() => {
    if (user) {
      loadUserResumes();
    }
  }, [user]);

  const loadUserResumes = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app';
    try {
      const resp = await GlobalApi.GetUserResumes(userEmail);
      const list = resp?.data?.data || [];
      setResumes(list);
      if (list.length > 0) {
        setSelectedResume(list[0]);
        fetchCoachAdvice(list[0]);
      }
    } catch (e) {
      console.error('Error fetching resumes:', e);
    }
  };

  const fetchCoachAdvice = async (resumeToAnalyze) => {
    if (!resumeToAnalyze) return;
    setLoading(true);

    try {
      const res = await fetch('/api/career/coach-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: resumeToAnalyze,
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        setCoachData(data.data);
      }
    } catch (e) {
      toast.error('Failed to generate career coach recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" /> AI Executive Career Coach
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Career Growth & Action Roadmap</h1>
          <p className="text-xs text-indigo-200">
            Personalized career milestones, skill upgrade recommendations, and market readiness analysis.
          </p>
        </div>

        {resumes.length > 0 && (
          <Button
            onClick={() => fetchCoachAdvice(selectedResume)}
            disabled={loading}
            size="sm"
            className="bg-white text-indigo-900 hover:bg-indigo-50 font-semibold gap-2 text-xs"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-indigo-600" />} Re-Analyze Profile
          </Button>
        )}
      </div>

      {loading ? (
        <div className="border rounded-2xl p-12 text-center space-y-3 bg-white dark:bg-slate-900">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Analyzing resume background & market trends...</p>
        </div>
      ) : coachData ? (
        <div className="space-y-6">
          {/* Readiness Score Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-2xl p-5 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-indigo-600" /> Career Readiness Index
                </span>
                <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{coachData.readinessScore} / 100</p>
                <p className="text-xs text-slate-500">{coachData.headline}</p>
              </div>
              <div className="h-16 w-16 rounded-full border-4 border-indigo-600 flex items-center justify-center font-black text-indigo-600 text-lg">
                {coachData.readinessScore}%
              </div>
            </div>

            <div className="border rounded-2xl p-5 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> ATS Health Score
                </span>
                <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{coachData.atsHealthScore} / 100</p>
                <p className="text-xs text-slate-500">High alignment with automated scanner parsers</p>
              </div>
              <div className="h-16 w-16 rounded-full border-4 border-emerald-500 flex items-center justify-center font-black text-emerald-600 text-lg">
                {coachData.atsHealthScore}%
              </div>
            </div>
          </div>

          {/* Strategic Executive Summary */}
          <div className="border rounded-2xl p-5 bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40 space-y-2">
            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-indigo-600" /> Coach Assessment Summary
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{coachData.careerSummary}</p>
          </div>

          {/* Action Roadmap Steps */}
          <div className="border rounded-2xl p-5 bg-white dark:bg-slate-900 shadow-sm space-y-4">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Target className="h-4 w-4 text-indigo-600" /> Recommended Action Steps ({coachData.actionPlan?.length || 0})
            </span>

            <div className="space-y-3">
              {coachData.actionPlan?.map((act) => (
                <div key={act.id} className="border p-4 rounded-xl flex items-start justify-between gap-4 bg-slate-50 dark:bg-slate-800/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${act.priority === 'High' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>
                        {act.priority} Priority
                      </span>
                      <strong className="text-xs font-bold text-slate-900 dark:text-slate-100">{act.title}</strong>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{act.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* High Impact Skills & Interview Focus */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-2xl p-5 bg-white dark:bg-slate-900 shadow-sm space-y-3">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Award className="h-4 w-4 text-indigo-600" /> High-Impact Skill Upgrades
              </span>
              <div className="space-y-2">
                {coachData.recommendedSkills?.map((s, i) => (
                  <div key={i} className="border p-2.5 rounded-lg text-xs space-y-0.5">
                    <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{s.name}</strong>
                    <p className="text-[11px] text-slate-500">{s.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border rounded-2xl p-5 bg-white dark:bg-slate-900 shadow-sm space-y-3">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Interview Focus Areas
              </span>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {coachData.interviewFocusAreas?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 border-b pb-2 last:border-none">
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="border rounded-2xl p-8 text-center text-slate-500 text-xs">
          Select or create a resume to generate AI career coach insights.
        </div>
      )}
    </div>
  );
}
