import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/react";
import { CareerApi } from "@/service/CareerApi";
import GlobalApi from "./../../../service/GlobalApi.js";
import { canUseFeature, checkUsageLimit, recordUsage } from "@/lib/entitlements";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { printResume } from "@/lib/printUtils";
import {
  FileText,
  ArrowLeft,
  Sparkles,
  Printer,
  Save,
  Loader2,
  Building,
  User,
  ShieldCheck,
  Copy,
  CheckCircle2,
  AlertCircle,
  Wand2,
} from "lucide-react";

export default function CoverLetterEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";
  const userEmail = user?.primaryEmailAddress?.emailAddress || userId;

  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("idle"); // "idle" | "saving" | "saved" | "error"
  const [generating, setGenerating] = useState(false);
  const [refining, setRefining] = useState(false);

  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);

  // Form State
  const [letterData, setLetterData] = useState({
    id: id,
    title: "Cover Letter",
    company: "",
    jobTitle: "",
    recipientName: "Hiring Manager",
    recipientTitle: "Recruitment Lead",
    tone: "Professional",
    length: "Standard",
    templateId: "modern",
    subject: "",
    salutation: "Dear Hiring Manager,",
    opening: "",
    bodyParagraphs: ["", ""],
    closing: "",
    signOff: `Sincerely,\n${user?.fullName || "Candidate"}`,
  });

  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedAppId, setSelectedAppId] = useState("");

  useEffect(() => {
    loadInitialData();
  }, [id, userId]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [resumesRes, appsData, currentLetter] = await Promise.all([
        userEmail ? GlobalApi.GetUserResumes(userEmail) : Promise.resolve({ data: { data: [] } }),
        CareerApi.getApplications(userId),
        id && id !== "new" ? CareerApi.getCoverLetterById(userId, id) : Promise.resolve(null),
      ]);

      const userResumes = resumesRes.data?.data || [];
      setResumes(userResumes);
      setApplications(appsData || []);

      if (currentLetter) {
        setLetterData((prev) => ({
          ...prev,
          ...currentLetter,
          bodyParagraphs: Array.isArray(currentLetter.bodyParagraphs)
            ? currentLetter.bodyParagraphs
            : typeof currentLetter.content === "string"
            ? currentLetter.content.split("\n\n").filter(Boolean)
            : prev.bodyParagraphs,
        }));
        if (currentLetter.resumeId) setSelectedResumeId(currentLetter.resumeId);
        if (currentLetter.jobApplicationId) setSelectedAppId(currentLetter.jobApplicationId);
      } else if (userResumes.length > 0) {
        setSelectedResumeId(userResumes[0].documentId || userResumes[0].id);
      }
    } catch (err) {
      toast.error("Failed to load cover letter.");
      navigate("/dashboard/cover-letters");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setLetterData((prev) => ({ ...prev, [field]: value }));
    setSaveStatus("idle");
  };

  const handleBodyParagraphChange = (index, value) => {
    setLetterData((prev) => {
      const updated = [...prev.bodyParagraphs];
      updated[index] = value;
      return { ...prev, bodyParagraphs: updated };
    });
    setSaveStatus("idle");
  };

  const handleSave = async () => {
    setSaveStatus("saving");
    try {
      const contentString = [
        letterData.salutation,
        letterData.opening,
        ...letterData.bodyParagraphs,
        letterData.closing,
        letterData.signOff,
      ].join("\n\n");

      const saved = await CareerApi.saveCoverLetter(userId, {
        ...letterData,
        content: contentString,
        resumeId: selectedResumeId,
        jobApplicationId: selectedAppId,
      });

      setSaveStatus("saved");
      toast.success("Cover letter saved successfully.");
      setLetterData((prev) => ({ ...prev, id: saved.id }));
    } catch (err) {
      setSaveStatus("error");
      toast.error(err.message || "Failed to save cover letter.");
    }
  };

  const handleDuplicate = async () => {
    try {
      const contentString = [
        letterData.salutation,
        letterData.opening,
        ...letterData.bodyParagraphs,
        letterData.closing,
        letterData.signOff,
      ].join("\n\n");

      const duplicated = await CareerApi.saveCoverLetter(userId, {
        ...letterData,
        id: undefined,
        title: `${letterData.title} (Copy)`,
        content: contentString,
      });

      toast.success("Cover letter duplicated!");
      navigate(`/dashboard/cover-letters/${duplicated.id}/edit`);
    } catch (err) {
      toast.error("Failed to duplicate cover letter.");
    }
  };

  const handleGenerateAi = async () => {
    if (!canUseFeature(user, "aiCoverLetter")) {
      toast.error("AI Cover Letter generation requires a Pro plan.");
      return;
    }

    const usage = checkUsageLimit(user, "aiCoverLetter");
    if (!usage.allowed) {
      toast.error(`Monthly cover letter quota reached (${usage.current}/${usage.limit}).`);
      return;
    }

    setGenerating(true);
    try {
      const resumeObj = resumes.find(
        (r) => r.documentId === selectedResumeId || String(r.id) === String(selectedResumeId)
      );
      const appObj = applications.find((a) => String(a.id) === String(selectedAppId));

      const params = {
        resumeData: resumeObj || { firstName: user?.firstName || "Candidate", jobTitle: letterData.jobTitle },
        jobDescription: appObj ? appObj.jobDescription : "",
        company: letterData.company || appObj?.company || "Target Company",
        jobTitle: letterData.jobTitle || appObj?.jobTitle || "Position",
        tone: letterData.tone,
        length: letterData.length,
        recipientName: letterData.recipientName,
        recipientTitle: letterData.recipientTitle,
      };

      const result = await CareerApi.generateAiCoverLetter(params, userId);

      setLetterData((prev) => ({
        ...prev,
        subject: result.subject || prev.subject,
        salutation: result.salutation || prev.salutation,
        opening: result.opening || prev.opening,
        bodyParagraphs: Array.isArray(result.bodyParagraphs) ? result.bodyParagraphs : prev.bodyParagraphs,
        closing: result.closing || prev.closing,
        signOff: result.signOff || prev.signOff,
      }));

      recordUsage(user, "aiCoverLetter");
      setSaveStatus("idle");
      toast.success("AI Cover Letter generated with grounded resume facts.");
    } catch (err) {
      toast.error(err.message || "Failed to generate AI cover letter.");
    } finally {
      setGenerating(false);
    }
  };

  const handleRefineTone = async (newTone) => {
    setLetterData((prev) => ({ ...prev, tone: newTone }));
    await handleGenerateAi();
  };

  const handlePrint = () => {
    const docTitle = letterData?.companyName
      ? `Cover_Letter_${letterData.companyName.replace(/\s+/g, '_')}`
      : 'Cover_Letter';
    printResume(docTitle);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
        Loading cover letter editor...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto print:p-0 print:m-0 print:max-w-none">
      {/* Top Header Controls (Hidden in Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b print:hidden">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/cover-letters")} className="text-xs">
            <ArrowLeft className="w-4 h-4 mr-1" /> Cover Letters
          </Button>

          <Input
            value={letterData.title}
            onChange={(e) => handleChange("title", e.target.value)}
            className="text-lg font-bold h-9 max-w-xs border-transparent hover:border-input focus:border-input"
          />

          {/* Save Status Badge */}
          <div className="flex items-center gap-1.5 text-xs font-medium">
            {saveStatus === "saving" && (
              <span className="flex items-center gap-1 text-amber-600 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-full border border-amber-200">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Saved
              </span>
            )}
            {saveStatus === "error" && (
              <span className="flex items-center gap-1 text-rose-600 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-full border border-rose-200">
                <AlertCircle className="w-3.5 h-3.5" /> Save failed
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDuplicate}>
            <Copy className="w-4 h-4 mr-1.5" /> Duplicate
          </Button>

          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1.5" /> Print / Export PDF
          </Button>

          <Button size="sm" onClick={handleSave} disabled={saveStatus === "saving"}>
            {saveStatus === "saving" ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
            Save
          </Button>
        </div>
      </div>

      {/* Main 3-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Target Job Context & Document Settings (Hidden in Print) */}
        <div className="lg:col-span-3 space-y-4 print:hidden">
          <Card>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Target Context & Linking
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Base Master Resume</label>
                <select
                  className="w-full h-8 px-2 rounded border bg-background text-xs"
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                >
                  {resumes.map((r) => (
                    <option key={r.documentId || r.id} value={r.documentId || r.id}>
                      {r.title || "Untitled Resume"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Link Target Job Application</label>
                <select
                  className="w-full h-8 px-2 rounded border bg-background text-xs"
                  value={selectedAppId}
                  onChange={(e) => {
                    setSelectedAppId(e.target.value);
                    const appObj = applications.find((a) => String(a.id) === String(e.target.value));
                    if (appObj) {
                      setLetterData((prev) => ({
                        ...prev,
                        company: appObj.company,
                        jobTitle: appObj.jobTitle,
                      }));
                    }
                  }}
                >
                  <option value="">-- None (Manual inputs) --</option>
                  {applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.jobTitle} at {a.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Company Name</label>
                <Input
                  value={letterData.company}
                  onChange={(e) => handleChange("company", e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Target Job Title</label>
                <Input
                  value={letterData.jobTitle}
                  onChange={(e) => handleChange("jobTitle", e.target.value)}
                  placeholder="e.g. Senior Developer"
                  className="h-8 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t">
                <div>
                  <label className="font-semibold block mb-1">Recipient Name</label>
                  <Input
                    value={letterData.recipientName}
                    onChange={(e) => handleChange("recipientName", e.target.value)}
                    placeholder="Hiring Manager"
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Recipient Title</label>
                  <Input
                    value={letterData.recipientTitle}
                    onChange={(e) => handleChange("recipientTitle", e.target.value)}
                    placeholder="Recruitment Lead"
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 border-t">
                <label className="font-semibold block mb-1">Visual Template Style</label>
                <select
                  className="w-full h-8 px-2 rounded border bg-background text-xs"
                  value={letterData.templateId}
                  onChange={(e) => handleChange("templateId", e.target.value)}
                >
                  <option value="modern">Modern Clean (Sans-Serif)</option>
                  <option value="executive">Corporate Executive (Serif Accent)</option>
                  <option value="minimal">Minimalist Classic</option>
                  <option value="creative">Creative Accent Header</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CENTER COLUMN: Live Document Editor Canvas */}
        <div className="lg:col-span-6 print:col-span-12">
          <Card className="shadow-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-[750px] p-8 sm:p-12 space-y-6 print:shadow-none print:border-none print:p-0">
            {/* Header */}
            <div className="border-b pb-6 space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-primary">{user?.fullName || "Candidate Name"}</h2>
              <p className="text-xs text-muted-foreground">{letterData.jobTitle || "Target Professional Role"}</p>
              <p className="text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress || ""}</p>
            </div>

            {/* Date & Recipient Block */}
            <div className="space-y-1 text-xs text-muted-foreground pt-2">
              <p>{new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</p>
              <p className="font-semibold text-foreground pt-2">{letterData.recipientName || "Hiring Manager"}</p>
              <p>{letterData.recipientTitle || "Recruitment Manager"}</p>
              <p>{letterData.company || "Target Organization"}</p>
            </div>

            {/* Subject Line */}
            <div className="py-1 border-b">
              <Input
                value={letterData.subject}
                onChange={(e) => handleChange("subject", e.target.value)}
                placeholder="Subject: Application for Role Position"
                className="font-bold text-sm border-transparent hover:border-input focus:border-input p-0 h-auto"
              />
            </div>

            {/* Salutation */}
            <div>
              <Input
                value={letterData.salutation}
                onChange={(e) => handleChange("salutation", e.target.value)}
                className="font-semibold text-sm border-transparent hover:border-input focus:border-input p-0 h-auto"
              />
            </div>

            {/* Opening Paragraph */}
            <div>
              <Textarea
                rows={3}
                value={letterData.opening}
                onChange={(e) => handleChange("opening", e.target.value)}
                placeholder="Opening paragraph expressing enthusiasm and key value..."
                className="text-xs leading-relaxed border-transparent hover:border-input focus:border-input p-1"
              />
            </div>

            {/* Body Paragraphs */}
            <div className="space-y-4">
              {letterData.bodyParagraphs.map((para, idx) => (
                <div key={idx} className="relative group">
                  <Textarea
                    rows={4}
                    value={para}
                    onChange={(e) => handleBodyParagraphChange(idx, e.target.value)}
                    placeholder={`Body paragraph ${idx + 1} detailing grounded accomplishments...`}
                    className="text-xs leading-relaxed border-transparent hover:border-input focus:border-input p-1"
                  />
                </div>
              ))}
            </div>

            {/* Closing Paragraph */}
            <div>
              <Textarea
                rows={2}
                value={letterData.closing}
                onChange={(e) => handleChange("closing", e.target.value)}
                placeholder="Closing paragraph and call to action..."
                className="text-xs leading-relaxed border-transparent hover:border-input focus:border-input p-1"
              />
            </div>

            {/* Sign Off */}
            <div className="pt-4 border-t text-xs space-y-1">
              <Textarea
                rows={2}
                value={letterData.signOff}
                onChange={(e) => handleChange("signOff", e.target.value)}
                className="font-medium text-xs border-transparent hover:border-input p-1"
              />
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN: AI Career Assistant & Quick Refinements (Hidden in Print) */}
        <div className="lg:col-span-3 space-y-4 print:hidden">
          <Card className="border-purple-200 dark:border-purple-900/50 bg-purple-50/20 dark:bg-purple-950/20">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> AI Grounded Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3 text-xs">
              <div className="space-y-2">
                <div>
                  <label className="font-semibold block mb-1">Target Tone</label>
                  <select
                    className="w-full h-8 px-2 rounded border bg-background text-xs"
                    value={letterData.tone}
                    onChange={(e) => handleChange("tone", e.target.value)}
                  >
                    <option value="Professional">Professional</option>
                    <option value="Confident">Confident</option>
                    <option value="Concise">Concise</option>
                    <option value="Enthusiastic">Enthusiastic</option>
                    <option value="Formal">Formal</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Target Word Count</label>
                  <select
                    className="w-full h-8 px-2 rounded border bg-background text-xs"
                    value={letterData.length}
                    onChange={(e) => handleChange("length", e.target.value)}
                  >
                    <option value="Concise">Concise (~200 words)</option>
                    <option value="Standard">Standard (~300 words)</option>
                    <option value="Detailed">Detailed (~400 words)</option>
                  </select>
                </div>

                <Button
                  onClick={handleGenerateAi}
                  disabled={generating}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Drafting Letter...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" /> Generate Grounded Draft
                    </>
                  )}
                </Button>
              </div>

              {/* Quick AI Refine Actions */}
              <div className="pt-3 border-t space-y-2">
                <span className="font-bold text-[11px] uppercase tracking-wider text-muted-foreground block">
                  Quick AI Refinements
                </span>

                <div className="space-y-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs h-8"
                    onClick={() => handleRefineTone("Concise")}
                    disabled={generating}
                  >
                    <Wand2 className="w-3.5 h-3.5 mr-2 text-purple-600" /> Make Concise
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs h-8"
                    onClick={() => handleRefineTone("Confident")}
                    disabled={generating}
                  >
                    <Wand2 className="w-3.5 h-3.5 mr-2 text-purple-600" /> Boost Impact & Confidence
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs h-8"
                    onClick={() => handleRefineTone("Formal")}
                    disabled={generating}
                  >
                    <Wand2 className="w-3.5 h-3.5 mr-2 text-purple-600" /> Make Corporate Formal
                  </Button>
                </div>
              </div>

              {/* Fact Shield Reminder */}
              <div className="p-2.5 rounded bg-purple-100/60 dark:bg-purple-900/40 text-[11px] text-purple-900 dark:text-purple-200 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                <span>Fact-Checked: Generated content uses verified master resume history without fabrication.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
