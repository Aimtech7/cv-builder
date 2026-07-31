import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AiApi } from "@/service/AiApi.js";
import { CheckCircle2, AlertCircle, BookOpen, LoaderCircle, Sparkles, ShieldCheck, Target } from "lucide-react";
import { toast } from "sonner";

export function SkillGapTool({ resumes = [], selectedResumeId }) {
  const [activeResumeId, setActiveResumeId] = useState(selectedResumeId || resumes[0]?.documentId || resumes[0]?.id || "");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [gapAnalysis, setGapAnalysis] = useState(null);

  const currentResume = resumes.find(
    (r) => r.documentId === activeResumeId || r.resumeId === activeResumeId || String(r.id) === String(activeResumeId)
  ) || resumes[0];

  const handleAnalyzeGap = async (e) => {
    if (e) e.preventDefault();
    if (!currentResume) {
      toast.error("Please select a resume.");
      return;
    }
    if (!jobDescription.trim()) {
      toast.error("Please paste the job description to compare against.");
      return;
    }

    setLoading(true);
    try {
      const result = await AiApi.analyzeSkillGap(currentResume, jobDescription);
      setGapAnalysis(result);
      toast.success("Skill Gap Analysis complete!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to complete skill gap analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <Target className="h-4 w-4" />
            <span>Honest Capability Benchmarking</span>
          </div>
          <CardTitle className="text-xl">Skill Gap Analysis & Recommendations</CardTitle>
          <CardDescription>
            Identify missing technical competencies, weakly demonstrated skills, and targeted learning recommendations for your target role.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleAnalyzeGap} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Select Your Resume *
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
                placeholder="Paste job posting details here to benchmark required vs candidate skills..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="bg-primary text-white gap-2">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Analyze Skill Gaps
            </Button>
          </form>
        </CardContent>
      </Card>

      {gapAnalysis && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Fact Integrity Notice */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              <strong className="font-semibold">Ethical Career Guidance:</strong> We never encourage falsely claiming unpossessed expertise. If you have hands-on experience with missing tools from side projects or previous roles, update your resume. Otherwise, use the learning suggestions below to build genuine competence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Matched Skills */}
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-green-700 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Matched Demonstrated Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(gapAnalysis.matchedSkills) && gapAnalysis.matchedSkills.length > 0 ? (
                    gapAnalysis.matchedSkills.map((sk, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-green-500/10 text-green-700 dark:text-green-300 text-xs font-semibold border border-green-500/20">
                        ✓ {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No overlapping skills found</span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Potential Gaps */}
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <AlertCircle className="h-4 w-4" />
                  Potential Skill Gaps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(gapAnalysis.potentialGaps) && gapAnalysis.potentialGaps.length > 0 ? (
                    gapAnalysis.potentialGaps.map((sk, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold border border-amber-500/20">
                        ! {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No critical skill gaps detected</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Weakly Demonstrated & Suggested Learning */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Skills Mentioned But Weakly Demonstrated
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {Array.isArray(gapAnalysis.weaklyDemonstratedSkills) &&
                    gapAnalysis.weaklyDemonstratedSkills.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Recommended Learning & Skill Focus
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {Array.isArray(gapAnalysis.suggestedLearningAreas) &&
                    gapAnalysis.suggestedLearningAreas.map((area, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span>{area}</span>
                      </li>
                    ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default SkillGapTool;
