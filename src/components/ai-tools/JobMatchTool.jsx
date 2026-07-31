import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AiApi } from "@/service/AiApi.js";
import { CheckCircle2, XCircle, Sparkles, LoaderCircle, ShieldAlert, GitBranch, Target } from "lucide-react";
import { toast } from "sonner";

export function JobMatchTool({ resumes = [], selectedResumeId }) {
  const [activeResumeId, setActiveResumeId] = useState(selectedResumeId || resumes[0]?.documentId || resumes[0]?.id || "");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  const currentResume = resumes.find(
    (r) => r.documentId === activeResumeId || r.resumeId === activeResumeId || String(r.id) === String(activeResumeId)
  ) || resumes[0];

  const handleRunMatch = async (e) => {
    if (e) e.preventDefault();
    if (!currentResume) {
      toast.error("Please select a resume.");
      return;
    }
    if (!jobDescription.trim()) {
      toast.error("Please paste the job description to match against.");
      return;
    }

    setLoading(true);
    try {
      const result = await AiApi.matchJob(currentResume, jobDescription);
      setMatchResult(result);
      toast.success("Job Match analysis completed!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to calculate job match score.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <GitBranch className="h-4 w-4" />
            <span>Targeted Compatibility Benchmarking</span>
          </div>
          <CardTitle className="text-xl">Resume-to-Job Matching & Fit Score</CardTitle>
          <CardDescription>
            Calculate sub-scores across Skills, Keywords, Experience, and Education alignment for target job postings.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleRunMatch} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Select Resume *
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

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Target Job Description *
              </label>
              <Textarea
                className="min-h-[140px] text-sm leading-relaxed"
                placeholder="Paste the target job posting to analyze job fit score..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="bg-primary text-white gap-2">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Calculate Match Score
            </Button>
          </form>
        </CardContent>
      </Card>

      {matchResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Top Score Banner */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Overall Job Fit Score</span>
              </div>
              <h3 className="text-4xl font-extrabold tracking-tight">
                {matchResult.overallMatchScore} <span className="text-xl font-normal text-slate-400">/ 100</span>
              </h3>
              <p className="text-xs text-slate-400">
                Internal estimate calculated based on skills, keyword coverage, and role experience requirements.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/10 border border-white/10 text-[11px] text-slate-300 max-w-xs leading-relaxed flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Internal metric provided for resume optimization purposes only; not an official employer grade.</span>
            </div>
          </div>

          {/* Breakdown Progress Bars */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Skills Match</span>
                  <span className="font-bold text-primary">{matchResult.breakdown?.skillsMatch}%</span>
                </div>
                <Progress value={matchResult.breakdown?.skillsMatch} className="h-2" />
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Keyword Coverage</span>
                  <span className="font-bold text-purple-600">{matchResult.breakdown?.keywordCoverage}%</span>
                </div>
                <Progress value={matchResult.breakdown?.keywordCoverage} className="h-2" />
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Experience</span>
                  <span className="font-bold text-green-600">{matchResult.breakdown?.experienceAlignment}%</span>
                </div>
                <Progress value={matchResult.breakdown?.experienceAlignment} className="h-2" />
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Education</span>
                  <span className="font-bold text-blue-600">{matchResult.breakdown?.educationAlignment}%</span>
                </div>
                <Progress value={matchResult.breakdown?.educationAlignment} className="h-2" />
              </CardContent>
            </Card>
          </div>

          {/* Matched vs Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-green-700 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Matched Skills & Keywords
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(matchResult.matchedSkills) &&
                    matchResult.matchedSkills.map((sk, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-green-500/10 text-green-700 dark:text-green-300 text-xs font-semibold border border-green-500/20">
                        {sk}
                      </span>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-red-700 dark:text-red-400">
                  <XCircle className="h-4 w-4" />
                  Missing Skills & Keywords
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(matchResult.missingSkills) &&
                    matchResult.missingSkills.map((sk, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-700 dark:text-red-300 text-xs font-semibold border border-red-500/20">
                        {sk}
                      </span>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobMatchTool;
