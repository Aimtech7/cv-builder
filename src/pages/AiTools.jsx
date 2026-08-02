import React, { useEffect, useState } from "react";
import GlobalApi from "../../service/GlobalApi.js";
import { AiUsageBanner } from "@/components/ai-tools/AiUsageBanner";
import { JobAnalyzerTool } from "@/components/ai-tools/JobAnalyzerTool";
import { AtsCheckerTool } from "@/components/ai-tools/AtsCheckerTool";
import { JobMatchTool } from "@/components/ai-tools/JobMatchTool";
import { SkillGapTool } from "@/components/ai-tools/SkillGapTool";
import { ResumeTailorTool } from "@/components/ai-tools/ResumeTailorTool";
import { ResumeReviewerTool } from "@/components/ai-tools/ResumeReviewerTool";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, FileText, CheckCircle2, GitCompare, Target, Award, BrainCircuit } from "lucide-react";

export function AiTools() {
  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await GlobalApi.GetUserResumes();
      const list = res.data?.data || res.data || [];
      setResumes(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load user resumes:", err);
    } finally {
      setLoadingResumes(false);
    }
  };

  const handleResumeCreated = (newDoc) => {
    setResumes((prev) => [newDoc, ...prev]);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-4 md:p-8">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
          <BrainCircuit className="h-4 w-4" />
          <span>AimnexTech AI Intelligence</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          AI Resume Intelligence & Tailoring Hub
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-2xl leading-relaxed">
          Leverage server-side Google GenAI intelligence for job description analysis, ATS readiness checks, resume tailoring, skill gap detection, and executive content auditing.
        </p>
      </div>

      {/* AI Usage & Quota Bar */}
      <AiUsageBanner />

      {/* Main Tabs */}
      <Tabs defaultValue="analyzer" className="space-y-6">
        <TabsList className="bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap h-auto gap-1">
          <TabsTrigger value="analyzer" className="gap-2 text-xs py-2 px-3">
            <FileText className="h-3.5 w-3.5" />
            Job Analyzer
          </TabsTrigger>
          <TabsTrigger value="ats" className="gap-2 text-xs py-2 px-3">
            <CheckCircle2 className="h-3.5 w-3.5" />
            ATS Checker
          </TabsTrigger>
          <TabsTrigger value="matching" className="gap-2 text-xs py-2 px-3">
            <Target className="h-3.5 w-3.5" />
            Job Match
          </TabsTrigger>
          <TabsTrigger value="tailoring" className="gap-2 text-xs py-2 px-3">
            <GitCompare className="h-3.5 w-3.5" />
            AI Tailoring
          </TabsTrigger>
          <TabsTrigger value="skillgap" className="gap-2 text-xs py-2 px-3">
            <Sparkles className="h-3.5 w-3.5" />
            Skill Gap
          </TabsTrigger>
          <TabsTrigger value="reviewer" className="gap-2 text-xs py-2 px-3">
            <Award className="h-3.5 w-3.5" />
            Full Review
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analyzer">
          <JobAnalyzerTool />
        </TabsContent>

        <TabsContent value="ats">
          <AtsCheckerTool resumes={resumes} />
        </TabsContent>

        <TabsContent value="matching">
          <JobMatchTool resumes={resumes} />
        </TabsContent>

        <TabsContent value="tailoring">
          <ResumeTailorTool resumes={resumes} onResumeCreated={handleResumeCreated} />
        </TabsContent>

        <TabsContent value="skillgap">
          <SkillGapTool resumes={resumes} />
        </TabsContent>

        <TabsContent value="reviewer">
          <ResumeReviewerTool resumes={resumes} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AiTools;
