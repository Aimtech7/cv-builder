import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AiApi } from "@/service/AiApi.js";
import { CheckCircle2, AlertTriangle, AlertCircle, Sparkles, LoaderCircle, Award, Lightbulb } from "lucide-react";
import { toast } from "sonner";

export function ResumeReviewerTool({ resumes = [], selectedResumeId }) {
  const [activeResumeId, setActiveResumeId] = useState(selectedResumeId || resumes[0]?.documentId || resumes[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(null);

  const currentResume = resumes.find(
    (r) => r.documentId === activeResumeId || r.resumeId === activeResumeId || String(r.id) === String(activeResumeId)
  ) || resumes[0];

  const handleRunReview = async () => {
    if (!currentResume) {
      toast.error("Please select a resume to review.");
      return;
    }

    setLoading(true);
    try {
      const result = await AiApi.reviewResume(currentResume);
      setReview(result);
      toast.success("Full Resume Review completed!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to complete resume review.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <Award className="h-4 w-4" />
            <span>AI Executive Auditing</span>
          </div>
          <CardTitle className="text-xl">Full Resume Quality & Impact Review</CardTitle>
          <CardDescription>
            Evaluates clarity, professional tone, conciseness, repetition, bullet strength, section completeness, and visual hierarchy.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Select Resume for Audit *
              </label>
              <select
                className="w-full h-10 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                value={activeResumeId}
                onChange={(e) => setActiveResumeId(e.target.value)}
              >
                {resumes.map((r) => (
                  <option key={r.documentId || r.id} value={r.documentId || r.id}>
                    {r.title || "Untitled Resume"} ({r.jobTitle || "Full Stack Developer"})
                  </option>
                ))}
              </select>
            </div>

            <Button onClick={handleRunReview} disabled={loading || !currentResume} className="bg-primary text-white gap-2 h-10">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Run Full Resume Audit
            </Button>
          </div>
        </CardContent>
      </Card>

      {review && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Score Banner */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <div className="text-xs uppercase tracking-widest text-primary font-bold">Overall Resume Audit Score</div>
              <h3 className="text-4xl font-extrabold tracking-tight mt-1">
                {review.overallScore} <span className="text-xl font-normal text-slate-400">/ 100</span>
              </h3>
              <p className="text-xs text-slate-300 max-w-lg mt-1">{review.summary}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Strong Areas */}
            <Card className="border-green-500/20 bg-green-500/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-green-700 dark:text-green-400 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Strong Highlights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {Array.isArray(review.categories?.strong) &&
                    review.categories.strong.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-600 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </CardContent>
            </Card>

            {/* Needs Improvement */}
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Needs Improvement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {Array.isArray(review.categories?.needsImprovement) &&
                    review.categories.needsImprovement.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </CardContent>
            </Card>

            {/* Missing Elements */}
            <Card className="border-red-500/20 bg-red-500/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-red-700 dark:text-red-400 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Missing Elements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {Array.isArray(review.categories?.missing) &&
                    review.categories.missing.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Actionable Recommendations */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                Actionable Optimization Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                {Array.isArray(review.categories?.recommendations) &&
                  review.categories.recommendations.map((rec, idx) => (
                    <li key={idx} className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                      <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default ResumeReviewerTool;
