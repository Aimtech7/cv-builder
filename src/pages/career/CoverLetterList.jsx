import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/react";
import { Link, useNavigate } from "react-router-dom";
import { CareerApi } from "@/service/CareerApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { FileText, Plus, Edit, Trash2, Printer, Building, Calendar, Sparkles } from "lucide-react";

export default function CoverLetterList() {
  const { user } = useUser();
  const navigate = useNavigate();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";

  const [loading, setLoading] = useState(true);
  const [coverLetters, setCoverLetters] = useState([]);

  useEffect(() => {
    loadCoverLetters();
  }, [userId]);

  const loadCoverLetters = async () => {
    setLoading(true);
    try {
      const data = await CareerApi.getCoverLetters(userId);
      setCoverLetters(data || []);
    } catch (err) {
      toast.error("Failed to load cover letters.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = async () => {
    try {
      const newLetter = await CareerApi.saveCoverLetter(userId, {
        title: "Untitled Cover Letter",
        company: "",
        jobTitle: "",
        recipientName: "Hiring Manager",
        recipientTitle: "Recruitment Lead",
        tone: "Professional",
        length: "Standard",
        content: "",
      });
      navigate(`/dashboard/cover-letters/${newLetter.id}/edit`);
    } catch (err) {
      toast.error("Failed to create cover letter.");
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await CareerApi.deleteCoverLetter(userId, id);
      toast.success("Cover letter deleted.");
      loadCoverLetters();
    } catch (err) {
      toast.error("Failed to delete cover letter.");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cover Letter Builder</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Generate and edit AI-assisted, grounded cover letters formatted for target positions.
          </p>
        </div>

        <Button size="sm" onClick={handleCreateNew}>
          <Plus className="w-4 h-4 mr-1.5" /> Create Cover Letter
        </Button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">
          Loading cover letters...
        </div>
      ) : coverLetters.length === 0 ? (
        <Card className="border-dashed p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg">No Cover Letters Created Yet</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Draft personalized cover letters matching your master resume facts to any job description.
          </p>
          <Button size="sm" onClick={handleCreateNew}>
            <Plus className="w-4 h-4 mr-1.5" /> Create Cover Letter
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coverLetters.map((cl) => (
            <Card key={cl.id} className="hover:border-primary/40 transition-all flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded bg-purple-50 dark:bg-purple-950/50 text-purple-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-muted">
                    {cl.tone || "Professional"}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-base hover:underline">
                    <Link to={`/dashboard/cover-letters/${cl.id}/edit`}>{cl.title}</Link>
                  </h3>
                  {cl.jobTitle && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Building className="w-3.5 h-3.5" /> {cl.jobTitle} {cl.company ? `at ${cl.company}` : ""}
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-muted-foreground flex items-center gap-1 pt-2 border-t">
                  <Calendar className="w-3 h-3" /> Updated{" "}
                  {new Date(cl.updatedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </p>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                    <Link to={`/dashboard/cover-letters/${cl.id}/edit`}>
                      <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-rose-600 hover:text-rose-700"
                    onClick={() => handleDelete(cl.id, cl.title)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
