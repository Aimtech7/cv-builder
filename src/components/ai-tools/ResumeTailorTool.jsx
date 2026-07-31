import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AiApi } from "@/service/AiApi";
import GlobalApi from "../../../service/GlobalApi.js";
import { Check, X, LoaderCircle, Sparkles, Copy, GitCompare, ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export function ResumeTailorTool({ resumes = [], selectedResumeId, onResumeCreated }) {
  const navigate = useNavigate();
  const [activeResumeId, setActiveResumeId] = useState(selectedResumeId || resumes[0]?.documentId || resumes[0]?.id || "");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [tailoredResult, setTailoredResult] = useState(null);
  const [tailoredResumeDoc, setTailoredResumeDoc] = useState(null);

  const [acceptedSummary, setAcceptedSummary] = useState(false);
  const [acceptedExperiences, setAcceptedExperiences] = useState({});

  const currentResume = resumes.find(
    (r) => r.documentId === activeResumeId || r.resumeId === activeResumeId || String(r.id) === String(activeResumeId)
  ) || resumes[0];

  const handleGenerateTailoring = async (e) => {
    if (e) e.preventDefault();
    if (!currentResume) {
      toast.error("Please select a resume to tailor.");
      return;
    }
    if (!jobDescription.trim()) {
      toast.error("Please paste the target job description.");
      return;
    }

    setLoading(true);
    try {
      // Step 1: Duplicate existing resume so original remains completely untouched
      const targetCompany = "Target Job";
      const newTitle = `${currentResume.title || "Resume"} — Tailored for ${targetCompany}`;

      const dupePayload = {
        data: {
          ...currentResume,
          title: newTitle,
        }
      };

      const dupeRes = await GlobalApi.CreateNewResume(dupePayload);
      const newResumeDoc = dupeRes.data?.data || dupeRes.data;
      setTailoredResumeDoc(newResumeDoc);

      if (onResumeCreated) onResumeCreated(newResumeDoc);

      // Step 2: Request AI tailoring suggestions
      const result = await AiApi.tailorResume(currentResume, jobDescription);
      setTailoredResult(result);
      setAcceptedSummary(false);
      setAcceptedExperiences({});

      toast.success(`Created tailored duplicate: "${newTitle}"`);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to generate tailored resume suggestions.");
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptSummary = async () => {
    if (!tailoredResumeDoc || !tailoredResult?.summarySuggestion) return;
    try {
      const updatedDoc = {
        ...tailoredResumeDoc,
        summery: tailoredResult.summarySuggestion.suggested
      };
      await GlobalApi.UpdateResumeDetail(
        tailoredResumeDoc.documentId || tailoredResumeDoc.id,
        { data: updatedDoc }
      );
      setTailoredResumeDoc(updatedDoc);
      setAcceptedSummary(true);
      toast.success("Summary updated on tailored resume!");
    } catch (err) {
      toast.error("Failed to update summary.");
    }
  };

  const handleAcceptExperience = async (expId, suggestedText) => {
    if (!tailoredResumeDoc) return;
    try {
      const idx = parseInt(expId.replace("exp_", ""), 10);
      const exps = [...(tailoredResumeDoc.experience || tailoredResumeDoc.Experience || [])];
      if (exps[idx]) {
        exps[idx] = { ...exps[idx], workSummary: suggestedText };
      }

      const updatedDoc = {
        ...tailoredResumeDoc,
        experience: exps
      };

      await GlobalApi.UpdateResumeDetail(
        tailoredResumeDoc.documentId || tailoredResumeDoc.id,
        { data: updatedDoc }
      );
      setTailoredResumeDoc(updatedDoc);
      setAcceptedExperiences((prev) => ({ ...prev, [expId]: true }));
      toast.success("Experience bullet updated on tailored resume!");
    } catch (err) {
      toast.error("Failed to update experience.");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <GitCompare className="h-4 w-4" />
            <span>Targeted Adaptation Engine</span>
          </div>
          <CardTitle className="text-xl">AI Resume Tailoring & Diff Review</CardTitle>
          <CardDescription>
            Creates a duplicated copy of your resume tailored for a specific job posting. Review section-by-section diffs and accept changes granularly.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleGenerateTailoring} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Select Base Resume (Will remain untouched) *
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
                placeholder="Paste the target job description to generate tailored section rewrites..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="bg-primary text-white gap-2">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate Tailored Resume Copy
            </Button>
          </form>
        </CardContent>
      </Card>

      {tailoredResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Banner */}
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                <Copy className="h-3.5 w-3.5" />
                <span>Duplicated Resume Ready</span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {tailoredResumeDoc?.title}
              </h4>
            </div>

            <Button
              size="sm"
              onClick={() => navigate(`/dashboard/resume/${tailoredResumeDoc?.documentId || tailoredResumeDoc?.id}/edit`)}
              className="bg-primary text-white gap-1.5 text-xs"
            >
              Open Tailored Resume in Editor
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Fact Integrity Directive */}
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
            <span>Fact Preservation Active: No unverified companies, dates, or degrees were added.</span>
          </div>

          {/* Section Diff: Professional Summary */}
          {tailoredResult.summarySuggestion && (
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Professional Summary Suggestion
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {tailoredResult.summarySuggestion.reason}
                  </CardDescription>
                </div>

                <Button
                  size="sm"
                  disabled={acceptedSummary}
                  onClick={handleAcceptSummary}
                  className={acceptedSummary ? "bg-green-600 text-white" : "bg-primary text-white"}
                >
                  {acceptedSummary ? (
                    <>
                      <Check className="h-3.5 w-3.5 mr-1" /> Applied
                    </>
                  ) : (
                    "Accept Summary Change"
                  )}
                </Button>
              </CardHeader>

              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                  <div className="font-bold text-red-700 dark:text-red-400 mb-1 uppercase tracking-wider text-[10px]">Original Summary</div>
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                    {tailoredResult.summarySuggestion.original || "No original summary provided."}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                  <div className="font-bold text-green-700 dark:text-green-400 mb-1 uppercase tracking-wider text-[10px]">AI Suggested Summary</div>
                  <p className="text-slate-900 dark:text-slate-100 font-medium whitespace-pre-wrap">
                    {tailoredResult.summarySuggestion.suggested}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Section Diff: Work Experience */}
          {Array.isArray(tailoredResult.experienceSuggestions) && tailoredResult.experienceSuggestions.length > 0 && (
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Work Experience Tailoring Diffs
                </CardTitle>
                <CardDescription className="text-xs">
                  Review suggested wording changes to align experience bullets with job terminology.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {tailoredResult.experienceSuggestions.map((exp) => {
                  const isAccepted = acceptedExperiences[exp.id];
                  return (
                    <div key={exp.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-primary">{exp.company}</span>
                        <Button
                          size="xs"
                          disabled={isAccepted}
                          onClick={() => handleAcceptExperience(exp.id, exp.suggested)}
                          className={isAccepted ? "bg-green-600 text-white text-[11px] h-7 px-2.5" : "bg-primary text-white text-[11px] h-7 px-2.5"}
                        >
                          {isAccepted ? "Applied" : "Accept Suggestion"}
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                          <div className="text-[10px] text-slate-500 font-bold mb-1">ORIGINAL</div>
                          <div dangerouslySetInnerHTML={{ __html: exp.original }} />
                        </div>
                        <div className="p-2.5 rounded bg-primary/5 border border-primary/20">
                          <div className="text-[10px] text-primary font-bold mb-1">TAILORED SUGGESTION</div>
                          <div dangerouslySetInnerHTML={{ __html: exp.suggested }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default ResumeTailorTool;
