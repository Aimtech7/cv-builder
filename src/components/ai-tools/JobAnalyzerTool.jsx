import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AiApi } from "@/service/AiApi.js";
import { FileText, LoaderCircle, Sparkles, ShieldCheck, CheckCircle2, Tag, Layers, Wrench, GraduationCap } from "lucide-react";
import { toast } from "sonner";

export function JobAnalyzerTool({ onAnalysisComplete }) {
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    if (!jobDescription.trim()) {
      toast.error("Please paste a job description to analyze.");
      return;
    }

    setLoading(true);
    try {
      const result = await AiApi.analyzeJob(jobDescription);
      setAnalysis(result);
      if (onAnalysisComplete) onAnalysisComplete(result);
      toast.success("Job description analyzed successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to analyze job description.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" />
            <span>Prompt-Injection Protected Analyzer</span>
          </div>
          <CardTitle className="text-xl">Job Description Intelligence Analyzer</CardTitle>
          <CardDescription>
            Paste any target job posting below to extract required skills, keywords, seniority expectations, and core responsibilities.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                  Target Job Title (Optional)
                </label>
                <Input
                  placeholder="e.g. Senior Full Stack Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                  Company / Organization (Optional)
                </label>
                <Input
                  placeholder="e.g. Safaricom Ltd"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                Job Description Payload *
              </label>
              <Textarea
                className="min-h-[160px] text-sm leading-relaxed"
                placeholder="Paste the full job posting, key requirements, tech stack, and responsibilities here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full sm:w-auto bg-primary text-white gap-2">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Analyze Job Posting
            </Button>
          </form>
        </CardContent>
      </Card>

      {analysis && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="text-xs uppercase tracking-widest text-primary font-bold">Detected Role Metadata</div>
              <h3 className="text-2xl font-bold tracking-tight">{analysis.jobTitle || jobTitle || "Software Engineer"}</h3>
              <p className="text-sm text-slate-300 flex items-center gap-2 mt-1">
                <span>{analysis.company || company || "Target Employer"}</span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold">
                  {analysis.seniority || "Mid Level"}
                </span>
              </p>
            </div>
            <div className="text-xs bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
              <span className="text-slate-400 block">Experience Expectation:</span>
              <span className="font-semibold text-white">{analysis.experienceExpectations || "Not specified"}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Required Skills */}
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Required Core Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(analysis.requiredSkills) && analysis.requiredSkills.length > 0 ? (
                    analysis.requiredSkills.map((sk, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-green-500/10 text-green-700 dark:text-green-300 text-xs font-semibold border border-green-500/20">
                        {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No specific required skills listed</span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Preferred & Tools */}
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <Wrench className="h-4 w-4 text-primary" />
                  Tools & Preferred Technologies
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(analysis.toolsAndTech) && analysis.toolsAndTech.length > 0 ? (
                    analysis.toolsAndTech.map((tool, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-semibold border border-primary/20">
                        {tool}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">General software tools</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Keywords & Terminology */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <Tag className="h-4 w-4 text-purple-600" />
                Detected ATS Keywords & Domain Terminology
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {Array.isArray(analysis.keywords) &&
                  analysis.keywords.map((kw, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium border border-slate-200 dark:border-slate-700">
                      #{kw}
                    </span>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Responsibilities */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <Layers className="h-4 w-4 text-blue-600" />
                Key Role Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {Array.isArray(analysis.responsibilities) &&
                  analysis.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      <span>{resp}</span>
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

export default JobAnalyzerTool;
