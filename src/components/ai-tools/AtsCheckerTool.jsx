import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AiApi } from "@/service/AiApi.js";
import { CheckCircle2, AlertTriangle, LoaderCircle, ShieldAlert, Sparkles, Award, FileCheck } from "lucide-react";
import { toast } from "sonner";

export function AtsCheckerTool({ resumes = [], selectedResumeId, onSelectResume }) {
  const [activeResumeId, setActiveResumeId] = useState(selectedResumeId || resumes[0]?.documentId || resumes[0]?.id || "");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [atsReport, setAtsReport] = useState(null);

  const currentResume = resumes.find(
    (r) => r.documentId === activeResumeId || r.resumeId === activeResumeId || String(r.id) === String(activeResumeId)
  ) || resumes[0];

  const handleRunAtsCheck = async () => {
    if (!currentResume) {
      toast.error("Please select a resume to analyze.");
      return;
    }

    setLoading(true);
    try {
      const report = await AiApi.analyzeATS(currentResume, jobDescription);
      setAtsReport(report);
      toast.success("ATS Analysis completed successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to execute ATS analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <FileCheck className="h-4 w-4" />
            <span>Hybrid Scoring Engine</span>
          </div>
          <CardTitle className="text-xl">ATS Readiness & Compatibility Checker</CardTitle>
          <CardDescription>
            Analyze section completeness, formatting risks, contact fields, and semantic keywords against ATS algorithms.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Select Resume for Analysis *
              </label>
              <select
                className="w-full h-10 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                value={activeResumeId}
                onChange={(e) => {
                  setActiveResumeId(e.target.value);
                  if (onSelectResume) onSelectResume(e.target.value);
                }}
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
                Target Job Posting (Optional, for keyword matching)
              </label>
              <Textarea
                className="h-20 text-xs"
                placeholder="Paste job description here to compare keyword coverage..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleRunAtsCheck} disabled={loading || !currentResume} className="bg-primary text-white gap-2">
            {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Run ATS Compatibility Check
          </Button>
        </CardContent>
      </Card>

      {atsReport && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Top Score Banner */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Award className="h-5 w-5 text-yellow-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">ATS Readiness Score</span>
              </div>
              <h3 className="text-3xl font-extrabold tracking-tight">
                {atsReport.atsReadinessScore} <span className="text-lg font-normal text-slate-400">/ 100</span>
              </h3>
              <p className="text-xs text-slate-400 max-w-md">
                Estimated compatibility score evaluated across structural layout, contact fields, and semantic keywords.
              </p>
            </div>

            {/* Disclaimer */}
            <div className="p-3.5 rounded-xl bg-white/10 border border-white/10 text-[11px] text-slate-300 max-w-sm leading-relaxed flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
              <span>{atsReport.disclaimer}</span>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Content</span>
                  <span className="font-bold text-primary">{atsReport.breakdown?.content}%</span>
                </div>
                <Progress value={atsReport.breakdown?.content} className="h-2" />
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Keywords</span>
                  <span className="font-bold text-purple-600">{atsReport.breakdown?.keywords}%</span>
                </div>
                <Progress value={atsReport.breakdown?.keywords} className="h-2" />
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Structure</span>
                  <span className="font-bold text-green-600">{atsReport.breakdown?.structure}%</span>
                </div>
                <Progress value={atsReport.breakdown?.structure} className="h-2" />
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Readability</span>
                  <span className="font-bold text-blue-600">{atsReport.breakdown?.readability}%</span>
                </div>
                <Progress value={atsReport.breakdown?.readability} className="h-2" />
              </CardContent>
            </Card>
          </div>

          {/* Deterministic Checklist */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Deterministic ATS Checklist
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {Array.isArray(atsReport.deterministicChecks) &&
                  atsReport.deterministicChecks.map((check, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border flex items-center justify-between ${
                        check.passed
                          ? "bg-green-500/5 border-green-500/20 text-slate-800 dark:text-slate-200"
                          : "bg-amber-500/5 border-amber-500/20 text-amber-900 dark:text-amber-200"
                      }`}
                    >
                      <span>{check.label}</span>
                      {check.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                      )}
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Semantic Feedback */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                AI Semantic Insights & Tone Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {Array.isArray(atsReport.semanticFeedback) &&
                  atsReport.semanticFeedback.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{item}</span>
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

export default AtsCheckerTool;
