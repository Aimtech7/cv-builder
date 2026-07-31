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
import { CareerApi } from "@/service/CareerApi";
import { toast } from "sonner";
import { User, Briefcase, MapPin, DollarSign, Target, Loader2, Sparkles } from "lucide-react";

export default function CareerProfileModal({ open, onClose, userId, onProfileUpdated }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    targetJobTitle: "",
    careerLevel: "Mid Level",
    preferredIndustries: "",
    preferredLocations: "",
    employmentTypes: "Full-time",
    skills: "",
    yearsExperience: "",
    workPreference: "Remote / Hybrid",
    salaryPreference: "",
    careerGoals: "",
  });

  useEffect(() => {
    if (open && userId) {
      setLoading(true);
      CareerApi.getCareerProfile(userId)
        .then((data) => {
          if (data) setProfile((prev) => ({ ...prev, ...data }));
        })
        .catch((err) => console.error("Error loading profile:", err))
        .finally(() => setLoading(false));
    }
  }, [open, userId]);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await CareerApi.saveCareerProfile(userId, profile);
      toast.success("Career profile updated successfully.");
      if (onProfileUpdated) onProfileUpdated(updated);
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-primary">
            <User className="h-5 w-5" />
            <DialogTitle>Career Profile & Preferences</DialogTitle>
          </div>
          <DialogDescription>
            Personalize your career objectives, skills, and target job preferences to guide AI tailoring and cover letters.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-12 flex justify-center items-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="targetJobTitle" className="text-xs font-semibold flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" /> Target Job Title
                </Label>
                <Input
                  id="targetJobTitle"
                  value={profile.targetJobTitle}
                  onChange={(e) => handleChange("targetJobTitle", e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="careerLevel" className="text-xs font-semibold">Career Experience Level</Label>
                <select
                  id="careerLevel"
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={profile.careerLevel}
                  onChange={(e) => handleChange("careerLevel", e.target.value)}
                >
                  <option value="Entry Level">Entry Level (0-2 yrs)</option>
                  <option value="Mid Level">Mid Level (2-5 yrs)</option>
                  <option value="Senior Level">Senior Level (5-8 yrs)</option>
                  <option value="Lead / Executive">Lead / Executive (8+ yrs)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preferredLocations" className="text-xs font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" /> Preferred Locations
                </Label>
                <Input
                  id="preferredLocations"
                  value={profile.preferredLocations}
                  onChange={(e) => handleChange("preferredLocations", e.target.value)}
                  placeholder="e.g. Nairobi, London, Remote"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="workPreference" className="text-xs font-semibold">Work Setting Preference</Label>
                <select
                  id="workPreference"
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={profile.workPreference}
                  onChange={(e) => handleChange("workPreference", e.target.value)}
                >
                  <option value="Remote">Remote Only</option>
                  <option value="Hybrid">Hybrid (On-site + Remote)</option>
                  <option value="On-site">On-site Only</option>
                  <option value="Flexible">Flexible / Open</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="salaryPreference" className="text-xs font-semibold flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-slate-500" /> Target Salary Range
                </Label>
                <Input
                  id="salaryPreference"
                  value={profile.salaryPreference}
                  onChange={(e) => handleChange("salaryPreference", e.target.value)}
                  placeholder="e.g. KES 200,000 - 350,000 / month"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="yearsExperience" className="text-xs font-semibold">Years of Total Experience</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  value={profile.yearsExperience}
                  onChange={(e) => handleChange("yearsExperience", e.target.value)}
                  placeholder="e.g. 4"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="skills" className="text-xs font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Core Skills & Technologies
              </Label>
              <Input
                id="skills"
                value={profile.skills}
                onChange={(e) => handleChange("skills", e.target.value)}
                placeholder="Comma separated skills (e.g. React, Node.js, TypeScript, PostgreSQL)"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="careerGoals" className="text-xs font-semibold flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-primary" /> Career Objectives & Goals
              </Label>
              <Textarea
                id="careerGoals"
                rows={3}
                value={profile.careerGoals}
                onChange={(e) => handleChange("careerGoals", e.target.value)}
                placeholder="Briefly describe your current career goals or target transition..."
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
                ) : (
                  "Save Career Profile"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
