import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, Briefcase, DollarSign, TrendingUp, Check, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useUser } from '@clerk/react';
import GlobalApi from '@/../service/GlobalApi';

export default function RoleRecommendationsPage() {
  const { user } = useUser();

  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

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
        fetchRoleRecommendations(list[0]);
      }
    } catch (e) {
      console.error('Error fetching resumes:', e);
    }
  };

  const fetchRoleRecommendations = async (resumeToAnalyze) => {
    if (!resumeToAnalyze) return;
    setLoading(true);

    try {
      const res = await fetch('/api/career/role-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: resumeToAnalyze,
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.recommendations) {
        setRecommendations(data.data.recommendations);
      }
    } catch (e) {
      toast.error('Failed to fetch role recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-semibold">
            <Briefcase className="h-3.5 w-3.5 text-indigo-400" /> AI Role Match Engine
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Tailored Job & Role Recommendations</h1>
          <p className="text-xs text-slate-300">
            Top target engineering & professional positions matching your technical skills and experience history.
          </p>
        </div>

        {resumes.length > 0 && (
          <Button
            onClick={() => fetchRoleRecommendations(selectedResume)}
            disabled={loading}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold gap-2 text-xs"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Refresh Match List
          </Button>
        )}
      </div>

      {loading ? (
        <div className="border rounded-2xl p-12 text-center space-y-3 bg-white dark:bg-slate-900">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Matching resume profile with high-demand job market roles...</p>
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((role) => (
            <div key={role.id} className="border rounded-2xl p-5 bg-white dark:bg-slate-900 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{role.roleTitle}</h3>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                      <DollarSign className="h-3.5 w-3.5" /> {role.estimatedSalary}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 rounded-full text-xs font-bold border border-indigo-200 dark:border-indigo-800">
                    {role.matchScore}% Match
                  </span>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-bold text-slate-500 block">Key Responsibilities:</span>
                  <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                    {role.keyResponsibilities?.slice(0, 3).map((resp, i) => (
                      <li key={i}>{resp}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 block">Matching Skills:</span>
                  <div className="flex flex-wrap gap-1">
                    {role.matchingSkills?.map((skill, idx) => (
                      <span key={idx} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {role.tailoringAdvice && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg text-xs text-slate-600 dark:text-slate-300 italic border">
                    &ldquo;{role.tailoringAdvice}&rdquo;
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border rounded-2xl p-8 text-center text-slate-500 text-xs">
          No role recommendations found. Select or update a resume to generate matching positions.
        </div>
      )}
    </div>
  );
}
