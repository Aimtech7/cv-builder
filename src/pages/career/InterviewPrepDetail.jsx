import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/react";
import { CareerApi } from "@/service/CareerApi";
import GlobalApi from "./../../../service/GlobalApi.js";
import { canUseFeature, checkUsageLimit, recordUsage } from "@/lib/entitlements";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import {
  MessageSquare,
  ArrowLeft,
  Sparkles,
  Plus,
  Save,
  Loader2,
  CheckCircle2,
  Building,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function InterviewPrepDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";
  const userEmail = user?.primaryEmailAddress?.emailAddress || userId;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [prepData, setPrepData] = useState({
    id: id,
    company: "Company Name",
    jobTitle: "Role Title",
    interviewType: "Behavioral",
    questions: [],
    notes: "",
  });

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [activeQuestionId, setActiveQuestionId] = useState(null);

  useEffect(() => {
    loadData();
  }, [id, userId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resumesRes, prepObj] = await Promise.all([
        userEmail ? GlobalApi.GetUserResumes(userEmail) : Promise.resolve({ data: { data: [] } }),
        CareerApi.getInterviewPrepById(userId, id),
      ]);

      const userResumes = resumesRes.data?.data || [];
      setResumes(userResumes);

      if (prepObj) {
        setPrepData(prepObj);
        if (prepObj.questions && prepObj.questions.length > 0) {
          setActiveQuestionId(prepObj.questions[0].id);
        }
      }
      if (userResumes.length > 0) {
        setSelectedResumeId(userResumes[0].documentId || userResumes[0].id);
      }
    } catch (err) {
      toast.error("Failed to load prep session.");
      navigate("/dashboard/interview-prep");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    if (!canUseFeature(user, "aiInterviewPrep")) {
      toast.error("AI Interview Prep requires a Pro subscription.");
      return;
    }

    const usage = checkUsageLimit(user, "aiInterviewPrep");
    if (!usage.allowed) {
      toast.error(`Monthly interview prep quota reached (${usage.current}/${usage.limit}).`);
      return;
    }

    setGenerating(true);
    try {
      const selectedResumeObj = resumes.find(
        (r) => r.documentId === selectedResumeId || String(r.id) === String(selectedResumeId)
      );

      const params = {
        resumeData: selectedResumeObj || { jobTitle: prepData.jobTitle },
        jobTitle: prepData.jobTitle,
        company: prepData.company,
        interviewType: prepData.interviewType,
      };

      const result = await CareerApi.generateAiInterviewPrep(params, userId);
      const newQuestions = Array.isArray(result.questions) ? result.questions : [];

      const merged = [...(prepData.questions || []), ...newQuestions];
      const updated = { ...prepData, questions: merged };
      setPrepData(updated);
      await CareerApi.saveInterviewPrep(userId, updated);

      recordUsage(user, "aiInterviewPrep");
      toast.success(`Generated ${newQuestions.length} tailored interview questions!`);
      if (newQuestions.length > 0) setActiveQuestionId(newQuestions[0].id);
    } catch (err) {
      toast.error(err.message || "Failed to generate interview questions.");
    } finally {
      setGenerating(false);
    }
  };

  const handleStarChange = (qId, starField, value) => {
    setPrepData((prev) => {
      const updatedQs = (prev.questions || []).map((q) => {
        if (q.id === qId) {
          return {
            ...q,
            starAnswer: {
              ...(q.starAnswer || {}),
              [starField]: value,
            },
          };
        }
        return q;
      });
      return { ...prev, questions: updatedQs };
    });
  };

  const handleNotesChange = (qId, value) => {
    setPrepData((prev) => {
      const updatedQs = (prev.questions || []).map((q) => {
        if (q.id === qId) {
          return { ...q, userNotes: value };
        }
        return q;
      });
      return { ...prev, questions: updatedQs };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await CareerApi.saveInterviewPrep(userId, prepData);
      toast.success("Interview prep updated.");
    } catch (err) {
      toast.error("Failed to save prep session.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddManualQuestion = () => {
    const newQ = {
      id: "q_" + Date.now(),
      category: prepData.interviewType,
      question: "Custom practice question...",
      guidance: "Structure your answer cleanly using key achievements.",
      starAnswer: { situation: "", task: "", action: "", result: "" },
      userNotes: "",
    };
    const updated = { ...prepData, questions: [...(prepData.questions || []), newQ] };
    setPrepData(updated);
    setActiveQuestionId(newQ.id);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
        Loading interview practice session...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/interview-prep")} className="text-xs mb-1">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Practice Sessions
          </Button>
          <div className="flex items-center gap-2">
            <Input
              value={prepData.jobTitle}
              onChange={(e) => setPrepData((prev) => ({ ...prev, jobTitle: e.target.value }))}
              className="text-xl font-bold h-9 max-w-xs border-transparent hover:border-input focus:border-input"
              placeholder="Job Title"
            />
            <span className="text-muted-foreground font-bold">at</span>
            <Input
              value={prepData.company}
              onChange={(e) => setPrepData((prev) => ({ ...prev, company: e.target.value }))}
              className="text-xl font-bold h-9 max-w-xs border-transparent hover:border-input focus:border-input"
              placeholder="Company Name"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
            Save
          </Button>
        </div>
      </div>

      {/* Control Banner & Generator */}
      <Card className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-amber-200 dark:border-amber-900/50">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">AI Practice Generator</span>
            </div>
            <h2 className="text-lg font-bold">Generate STAR Questions</h2>
            <p className="text-xs text-muted-foreground">
              Questions are tailored to candidate&apos;s resume and target role without inventing unsupplied facts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className="h-9 px-3 text-xs rounded-md border bg-background font-semibold"
              value={prepData.interviewType}
              onChange={(e) => setPrepData((prev) => ({ ...prev, interviewType: e.target.value }))}
            >
              <option value="Behavioral">Behavioral (STAR)</option>
              <option value="Technical">Technical</option>
              <option value="Role-Specific">Role-Specific</option>
              <option value="General">General / HR</option>
            </select>

            <Button onClick={handleGenerateQuestions} disabled={generating} className="bg-amber-600 hover:bg-amber-700 text-white">
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" /> Generate Questions
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Questions & STAR Framework Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Question Bank */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h3 className="font-bold text-sm">Question Bank ({prepData.questions?.length || 0})</h3>
            <Button variant="ghost" size="sm" onClick={handleAddManualQuestion} className="text-xs">
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Custom
            </Button>
          </div>

          {(!prepData.questions || prepData.questions.length === 0) ? (
            <Card className="p-8 text-center text-xs text-muted-foreground border-dashed">
              No questions yet. Click &quot;Generate Questions&quot; above to get started.
            </Card>
          ) : (
            <div className="space-y-2">
              {prepData.questions.map((q, idx) => {
                const isSelected = activeQuestionId === q.id;
                return (
                  <Card
                    key={q.id}
                    className={`cursor-pointer transition-all ${
                      isSelected ? "border-amber-500 bg-amber-500/5 shadow-sm" : "hover:border-primary/40"
                    }`}
                    onClick={() => setActiveQuestionId(q.id)}
                  >
                    <CardContent className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted">
                          {q.category || "General"}
                        </span>
                        <span className="text-[10px] font-semibold text-muted-foreground">Q{idx + 1}</span>
                      </div>
                      <p className="font-semibold text-xs line-clamp-2">{q.question}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Question Response & STAR Workspace */}
        <div className="lg:col-span-7">
          {activeQuestionId ? (
            (() => {
              const currentQ = prepData.questions.find((q) => q.id === activeQuestionId);
              if (!currentQ) return null;
              const star = currentQ.starAnswer || {};

              return (
                <Card className="space-y-6 p-6">
                  {/* Question Header */}
                  <div className="space-y-2 border-b pb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                      {currentQ.category || "Practice Question"}
                    </span>
                    <h2 className="text-lg font-bold">{currentQ.question}</h2>
                    {currentQ.guidance && (
                      <p className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded border">
                        💡 <strong>Answer Strategy:</strong> {currentQ.guidance}
                      </p>
                    )}
                  </div>

                  {/* STAR Method Form */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm flex items-center gap-1.5 text-primary">
                      <CheckCircle2 className="w-4 h-4" /> STAR Framework Response
                    </h3>

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-blue-600 block">S — Situation</label>
                        <Textarea
                          rows={2}
                          value={star.situation || ""}
                          onChange={(e) => handleStarChange(currentQ.id, "situation", e.target.value)}
                          placeholder="Describe the context, project background, or challenge..."
                          className="text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-purple-600 block">T — Task</label>
                        <Textarea
                          rows={2}
                          value={star.task || ""}
                          onChange={(e) => handleStarChange(currentQ.id, "task", e.target.value)}
                          placeholder="What was your specific responsibility or goal?"
                          className="text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-amber-600 block">A — Action</label>
                        <Textarea
                          rows={3}
                          value={star.action || ""}
                          onChange={(e) => handleStarChange(currentQ.id, "action", e.target.value)}
                          placeholder="Detailed steps you took, technical tools used, and problem solving..."
                          className="text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-emerald-600 block">R — Result</label>
                        <Textarea
                          rows={2}
                          value={star.result || ""}
                          onChange={(e) => handleStarChange(currentQ.id, "result", e.target.value)}
                          placeholder="Quantifiable outcome, team impact, or key learning..."
                          className="text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Personal Notes */}
                  <div className="space-y-1.5 pt-2 border-t text-xs">
                    <label className="font-bold block">Personal Speaking Notes</label>
                    <Textarea
                      rows={3}
                      value={currentQ.userNotes || ""}
                      onChange={(e) => handleNotesChange(currentQ.id, e.target.value)}
                      placeholder="Add key talking points, facts, or reminders..."
                      className="text-xs"
                    />
                  </div>

                  <Button className="w-full" onClick={handleSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Answer Strategy"}
                  </Button>
                </Card>
              );
            })()
          ) : (
            <Card className="p-12 text-center text-xs text-muted-foreground border-dashed">
              Select a question from the bank to practice your STAR response.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
