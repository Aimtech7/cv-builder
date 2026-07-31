import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/react";
import { Link, useNavigate } from "react-router-dom";
import GlobalApi from "./../../../service/GlobalApi.js";
import { CareerApi } from "@/service/CareerApi";
import { JobMatchTool } from "@/components/ai-tools/JobMatchTool";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Target, Sparkles, ShieldCheck } from "lucide-react";

export default function ResumeMatchPage() {
  const navigate = useNavigate();
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress;

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResumes();
  }, [userEmail]);

  const loadResumes = async () => {
    setLoading(true);
    try {
      if (userEmail) {
        const res = await GlobalApi.GetUserResumes(userEmail);
        const list = res.data?.data || [];
        setResumes(list);
      }
    } catch (err) {
      console.error("Failed to load resumes:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/career")} className="text-xs mb-1">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Career Dashboard
          </Button>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" /> Resume-to-Job Matching Analysis
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Evaluate how closely your master resume aligns with any target job description without inventing facts.
          </p>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-200">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Fact Grounding Rule:</span> Analysis uses strictly verified candidate achievements and experience. No qualifications or employment details are fabricated.
        </div>
      </div>

      {/* Job Match Tool Component */}
      <div className="bg-card rounded-xl border p-4 sm:p-6">
        <JobMatchTool resumes={resumes} />
      </div>
    </div>
  );
}
