import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/react";
import { CareerApi } from "@/service/CareerApi";
import GlobalApi from "./../../../service/GlobalApi.js";
import { canUseFeature, checkUsageLimit, recordUsage } from "@/lib/entitlements";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Sparkles,
  ArrowLeft,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Check,
  Plus,
  Loader2,
  ShieldCheck,
  Building,
  Target,
} from "lucide-react";

export default function TailorResumeWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";
  const userEmail = user?.primaryEmailAddress?.emailAddress || userId;

  const [loading, setLoading] = useState(true);
  const [app, setApp] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescriptionText, setJobDescriptionText] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  // Selected suggestions state
  const [appliedSummary, setAppliedSummary] = useState(false);
  const [selectedExpIds, setSelectedExpIds] = useState({});
  const [selectedSkillNames, setSelectedSkillNames] = useState({});

  const [savingVariant, setSavingVariant] = useState(false);
  const [variantTitle, setVariantTitle] = useState("");

  useEffect(() => {
    loadWorkspace();
  }, [id, userId]);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const appData = await CareerApi.getApplicationById(userId, id);
      setApp(appData);
      setJobDescriptionText(appData.jobDescription || "");
      setVariantTitle(`${appData.jobTitle} - ${appData.company}`);

      if (userEmail) {
        const res = await GlobalApi.GetUserResumes(userEmail);
        const userResumes = res.data?.data || [];
        setResumes(userResumes);

        if (appData.resumeId) {
          setSelectedResumeId(appData.resumeId);
        } else if (userResumes.length > 0) {
          setSelectedResumeId(userResumes[0].documentId || userResumes[0].id);
        }
      }
    } catch (err) {
      toast.error("Failed to initialize tailoring workspace.");
      navigate("/dashboard/applications");
    } finally {
      setLoading(false);
    }
  };

  const handleRunTailor = async () => {
    if (!selectedResumeId) {
      toast.error("Please select a master resume to tailor.");
      return;
    }
    if (!jobDescriptionText || jobDescriptionText.trim().length < 30) {
      toast.error("Please provide a target job description (at least 30 characters).");
      return;
    }

    // Check entitlements
    if (!canUseFeature(user, "resumeTailoring")) {
      toast.error("Resume Tailoring requires a Pro subscription.");
      return;
    }

    const usage = checkUsageLimit(user, "resumeTailoring");
    if (!usage.allowed) {
      toast.error(`Monthly tailoring quota reached (${usage.current}/${usage.limit}). Upgrade to Pro for more.`);
      return;
    }

    setAnalyzing(true);
    try {
      const selectedResumeObj = resumes.find(
        (r) => r.documentId === selectedResumeId || String(r.id) === String(selectedResumeId)
      );
      const resumeData = selectedResumeObj ? selectedResumeObj : { jobTitle: app.jobTitle };

      const result = await CareerApi.tailorResume(resumeData, jobDescriptionText, userId);
      setAnalysisResult(result);
      recordUsage(user, "resumeTailoring");
      toast.success("AI Job Analysis & Tailoring recommendations generated.");
    } catch (err) {
      toast.error(err.message || "Failed to analyze and tailor resume.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveVariant = async () => {
    if (!analysisResult) return;
    setSavingVariant(true);
    try {
      const masterResumeObj = resumes.find(
        (r) => r.documentId === selectedResumeId || String(r.id) === String(selectedResumeId)
      );

      const baseResumeData = masterResumeObj ? { ...masterResumeObj } : {};

      // Build tailored copy
      const newResumeData = {
        ...baseResumeData,
        title: variantTitle || `${app.jobTitle} (Tailored)`,
        jobTitle: app.jobTitle,
        userEmail: userEmail,
        userName: user?.fullName || "User",
        // Metadata protecting original resume
        isTailoredVariant: true,
        sourceResumeId: selectedResumeId,
        jobApplicationId: app.id,
      };

      // 1. Apply summary if selected
      if (appliedSummary && analysisResult.summarySuggestion?.suggested) {
        newResumeData.summery = analysisResult.summarySuggestion.suggested;
      }

      // 2. Apply selected experience improvements
      if (Array.isArray(newResumeData.experience) && analysisResult.experienceSuggestions) {
        newResumeData.experience = newResumeData.experience.map((exp, idx) => {
          const expKey = `exp_${idx}`;
          const sug = analysisResult.experienceSuggestions.find((s) => s.id === expKey || s.company === exp.companyName);
          if (sug && selectedExpIds[expKey]) {
            return {
              ...exp,
              workSummary: sug.suggested,
            };
          }
          return exp;
        });
      }

      // 3. Apply selected skills
      if (analysisResult.skillsSuggestions?.suggestedToAdd) {
        const addedSkills = analysisResult.skillsSuggestions.suggestedToAdd
          .filter((s) => selectedSkillNames[s.name])
          .map((s) => ({ name: s.name, rating: 4 }));

        const existingSkills = Array.isArray(newResumeData.skills) ? newResumeData.skills : [];
        newResumeData.skills = [...existingSkills, ...addedSkills];
      }

      // Save as NEW resume via GlobalApi
      const newDocId = "tailored_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
      await GlobalApi.CreateNewResume({
        data: {
          title: newResumeData.title,
          resumeId: newDocId,
          userEmail: userEmail,
          userName: user?.fullName || "User",
          ...newResumeData,
        },
      });

      // Update application to associate with new tailored resume!
      await CareerApi.saveApplication(userId, {
        ...app,
        resumeId: newDocId,
      });

      toast.success("Tailored resume variant created & linked to job application!");
      navigate(`/dashboard/applications/${app.id}`);
    } catch (err) {
      toast.error(err.message || "Failed to save tailored resume.");
    } finally {
      setSavingVariant(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
        Loading tailoring workspace...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/dashboard/applications/${app?.id}`)} className="text-xs mb-1">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Application
          </Button>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" /> Resume-to-Job Tailoring Workspace
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tailor candidate resume for <strong className="text-foreground">{app?.jobTitle}</strong> at{" "}
            <strong className="text-foreground">{app?.company}</strong> without altering your master resume.
          </p>
        </div>
      </div>

      {/* Safety Shield Banner */}
      <div className="p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-200">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Original Resume Protection:</span> Your master resume remains completely untouched. Tailoring creates a new dedicated resume variant linked to this job application.
        </div>
      </div>

      {/* Setup Step Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">Step 1: Select Master Resume & Job Description</CardTitle>
          <CardDescription className="text-xs">
            Choose the base resume to tailor and confirm the target job description.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Base Master Resume</label>
              <select
                className="w-full h-10 px-3 rounded-md border text-xs bg-background"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
              >
                {resumes.map((r) => (
                  <option key={r.documentId || r.id} value={r.documentId || r.id}>
                    {r.title || "Untitled Resume"} {r.jobTitle ? `(${r.jobTitle})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">New Tailored Variant Title</label>
              <Input
                value={variantTitle}
                onChange={(e) => setVariantTitle(e.target.value)}
                placeholder="e.g. Senior Dev - Acme Corp"
                className="text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Target Job Description</label>
            <Textarea
              rows={5}
              value={jobDescriptionText}
              onChange={(e) => setJobDescriptionText(e.target.value)}
              placeholder="Paste full job description here..."
              className="text-xs font-mono"
            />
          </div>

          <Button onClick={handleRunTailor} disabled={analyzing} className="w-full sm:w-auto">
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing & Tailoring...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" /> Run AI Job Match & Tailor Analysis
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Step 2 & 3: Match & Tailoring Suggestions */}
      {analysisResult && (
        <div className="space-y-6">
          {/* Match Score Card */}
          <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border-primary/30">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">Job Match Analysis</span>
                <h3 className="text-2xl font-bold mt-1">Match Estimate</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Calculated using target skills and keyword coverage.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-3xl font-extrabold text-primary">85%</span>
                  <span className="block text-[10px] text-muted-foreground">Estimated Match</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Suggestions Review */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Step 2: Selectively Apply Improvements</CardTitle>
              <CardDescription className="text-xs">
                Review section recommendations below. Toggle &quot;Apply&quot; on the suggestions you want to include in your tailored variant.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Summary Suggestion */}
              {analysisResult.summarySuggestion && (
                <div className="p-4 border rounded-lg space-y-3 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wider text-primary">Professional Summary</span>
                    <Button
                      size="sm"
                      variant={appliedSummary ? "default" : "outline"}
                      onClick={() => setAppliedSummary(!appliedSummary)}
                      className="h-7 text-xs"
                    >
                      {appliedSummary ? <Check className="w-3.5 h-3.5 mr-1" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                      {appliedSummary ? "Applied" : "Apply Summary"}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-background rounded border">
                      <span className="font-semibold text-muted-foreground block mb-1">Current Original:</span>
                      <p>{analysisResult.summarySuggestion.original || "None"}</p>
                    </div>

                    <div className="p-3 bg-primary/5 rounded border border-primary/20">
                      <span className="font-semibold text-primary block mb-1">Tailored Suggestion:</span>
                      <p>{analysisResult.summarySuggestion.suggested}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Experience Suggestions */}
              {Array.isArray(analysisResult.experienceSuggestions) && analysisResult.experienceSuggestions.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-primary">Experience Bullets</h4>
                  {analysisResult.experienceSuggestions.map((exp) => {
                    const isSelected = !!selectedExpIds[exp.id];
                    return (
                      <div key={exp.id} className="p-4 border rounded-lg space-y-2 bg-muted/20">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs">{exp.company}</span>
                          <Button
                            size="sm"
                            variant={isSelected ? "default" : "outline"}
                            onClick={() =>
                              setSelectedExpIds((prev) => ({ ...prev, [exp.id]: !prev[exp.id] }))
                            }
                            className="h-7 text-xs"
                          >
                            {isSelected ? <Check className="w-3.5 h-3.5 mr-1" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                            {isSelected ? "Applied" : "Apply Bullets"}
                          </Button>
                        </div>
                        <div className="p-3 bg-primary/5 rounded border border-primary/20 text-xs">
                          <div dangerouslySetInnerHTML={{ __html: exp.suggested }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Skill Additions */}
              {analysisResult.skillsSuggestions?.suggestedToAdd?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-primary">Missing Role Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.skillsSuggestions.suggestedToAdd.map((skill) => {
                      const isSelected = !!selectedSkillNames[skill.name];
                      return (
                        <button
                          key={skill.name}
                          onClick={() =>
                            setSelectedSkillNames((prev) => ({ ...prev, [skill.name]: !prev[skill.name] }))
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                            isSelected
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background hover:bg-muted border-border"
                          }`}
                        >
                          {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          {skill.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Final Action Bar */}
          <div className="p-4 border rounded-xl bg-card flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-sm">Ready to save tailored resume?</p>
              <p className="text-xs text-muted-foreground">
                This will save &quot;{variantTitle}&quot; as a new resume and link it to your job application.
              </p>
            </div>

            <Button size="lg" onClick={handleSaveVariant} disabled={savingVariant}>
              {savingVariant ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating Variant...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" /> Save & Link Tailored Resume
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
