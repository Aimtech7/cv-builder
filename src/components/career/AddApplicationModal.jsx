import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CareerApi, APPLICATION_STATUSES } from "@/service/CareerApi";
import GlobalApi from "./../../../service/GlobalApi";
import { toast } from "sonner";
import { Briefcase, Building, MapPin, Link as LinkIcon, Calendar, DollarSign, FileText, Loader2 } from "lucide-react";

export default function AddApplicationModal({ open, onClose, userId, userEmail, initialData = null, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [formData, setFormData] = useState({
    id: null,
    jobTitle: "",
    company: "",
    location: "",
    workMode: "Remote",
    jobUrl: "",
    source: "Direct",
    status: "SAVED",
    jobDescription: "",
    appliedAt: "",
    deadline: "",
    interviewDate: "",
    salaryMin: "",
    salaryMax: "",
    currency: "KES",
    resumeId: "",
    notes: "",
  });

  useEffect(() => {
    if (open) {
      if (userEmail) {
        GlobalApi.GetUserResumes(userEmail)
          .then((res) => setResumes(res.data?.data || []))
          .catch(() => setResumes([]));
      }
      if (initialData) {
        setFormData({
          id: initialData.id || null,
          jobTitle: initialData.jobTitle || "",
          company: initialData.company || "",
          location: initialData.location || "",
          workMode: initialData.workMode || "Remote",
          jobUrl: initialData.jobUrl || "",
          source: initialData.source || "Direct",
          status: initialData.status || "SAVED",
          jobDescription: initialData.jobDescription || "",
          appliedAt: initialData.appliedAt ? initialData.appliedAt.substring(0, 10) : "",
          deadline: initialData.deadline ? initialData.deadline.substring(0, 10) : "",
          interviewDate: initialData.interviewDate ? initialData.interviewDate.substring(0, 10) : "",
          salaryMin: initialData.salaryMin || "",
          salaryMax: initialData.salaryMax || "",
          currency: initialData.currency || "KES",
          resumeId: initialData.resumeId || "",
          notes: initialData.notes || "",
        });
      } else {
        setFormData({
          id: null,
          jobTitle: "",
          company: "",
          location: "",
          workMode: "Remote",
          jobUrl: "",
          source: "Direct",
          status: "SAVED",
          jobDescription: "",
          appliedAt: "",
          deadline: "",
          interviewDate: "",
          salaryMin: "",
          salaryMax: "",
          currency: "KES",
          resumeId: "",
          notes: "",
        });
      }
    }
  }, [open, initialData, userEmail]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.jobTitle || !formData.company) {
      toast.error("Job Title and Company are required.");
      return;
    }
    setSaving(true);
    try {
      const saved = await CareerApi.saveApplication(userId || userEmail, {
        ...formData,
        userEmail: userEmail || userId,
      });
      toast.success(initialData ? "Application updated." : "Job application added.");
      if (onSaved) onSaved(saved);
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to save application.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-primary">
            <Briefcase className="h-5 w-5" />
            <DialogTitle>{initialData ? "Edit Application" : "Track Job Application"}</DialogTitle>
          </div>
          <DialogDescription>
            Save job details, keep track of application progress, and connect resumes or cover letters.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="jobTitle" className="text-xs font-semibold flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-slate-500" /> Job Title *
              </Label>
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => handleChange("jobTitle", e.target.value)}
                placeholder="e.g. Senior Frontend Developer"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="company" className="text-xs font-semibold flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-500" /> Company Name *
              </Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => handleChange("company", e.target.value)}
                placeholder="e.g. Acme Corp"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location" className="text-xs font-semibold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" /> Location
              </Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleChange("location", e.target.value)}
                placeholder="e.g. Nairobi, Kenya or Remote"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="workMode" className="text-xs font-semibold">Work Mode</Label>
              <select
                id="workMode"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={formData.workMode}
                onChange={(e) => handleChange("workMode", e.target.value)}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="status" className="text-xs font-semibold">Pipeline Status</Label>
              <select
                id="status"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="source" className="text-xs font-semibold">Source / Platform</Label>
              <select
                id="source"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={formData.source}
                onChange={(e) => handleChange("source", e.target.value)}
              >
                <option value="Direct">Company Website / Direct</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Indeed">Indeed</option>
                <option value="Glassdoor">Glassdoor</option>
                <option value="Referral">Referral</option>
                <option value="Recruiter">Recruiter Outreach</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="jobUrl" className="text-xs font-semibold flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-slate-500" /> Job Posting Link (URL)
              </Label>
              <Input
                id="jobUrl"
                type="url"
                value={formData.jobUrl}
                onChange={(e) => handleChange("jobUrl", e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deadline" className="text-xs font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> Application Deadline
              </Label>
              <Input
                id="deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => handleChange("deadline", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="appliedAt" className="text-xs font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> Date Applied
              </Label>
              <Input
                id="appliedAt"
                type="date"
                value={formData.appliedAt}
                onChange={(e) => handleChange("appliedAt", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="salaryMin" className="text-xs font-semibold flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-slate-500" /> Salary Range Min
              </Label>
              <Input
                id="salaryMin"
                value={formData.salaryMin}
                onChange={(e) => handleChange("salaryMin", e.target.value)}
                placeholder="e.g. 150,000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="salaryMax" className="text-xs font-semibold flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-slate-500" /> Salary Range Max
              </Label>
              <Input
                id="salaryMax"
                value={formData.salaryMax}
                onChange={(e) => handleChange("salaryMax", e.target.value)}
                placeholder="e.g. 250,000"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="resumeId" className="text-xs font-semibold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-primary" /> Associated Resume
              </Label>
              <select
                id="resumeId"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={formData.resumeId}
                onChange={(e) => handleChange("resumeId", e.target.value)}
              >
                <option value="">-- Select Master or Tailored Resume --</option>
                {resumes.map((r) => (
                  <option key={r.documentId || r.id} value={r.documentId || r.id}>
                    {r.title || "Untitled Resume"} {r.jobTitle ? `(${r.jobTitle})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="jobDescription" className="text-xs font-semibold">Job Description</Label>
            <Textarea
              id="jobDescription"
              rows={4}
              value={formData.jobDescription}
              onChange={(e) => handleChange("jobDescription", e.target.value)}
              placeholder="Paste full job description text here for AI resume tailoring and cover letter generation..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs font-semibold">Personal Notes</Label>
            <Textarea
              id="notes"
              rows={2}
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Contacts, interview thoughts, follow-up reminders..."
            />
          </div>

          <DialogFooter className="pt-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : initialData ? (
                "Update Application"
              ) : (
                "Add Application"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
