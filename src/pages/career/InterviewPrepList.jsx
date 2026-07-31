import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/react";
import { Link, useNavigate } from "react-router-dom";
import { CareerApi } from "@/service/CareerApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { MessageSquare, Plus, Sparkles, Building, Calendar, Trash2 } from "lucide-react";

export default function InterviewPrepList() {
  const { user } = useUser();
  const navigate = useNavigate();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";

  const [loading, setLoading] = useState(true);
  const [preps, setPreps] = useState([]);

  useEffect(() => {
    loadInterviewPreps();
  }, [userId]);

  const loadInterviewPreps = async () => {
    setLoading(true);
    try {
      const data = await CareerApi.getInterviewPreps(userId);
      setPreps(data || []);
    } catch (err) {
      toast.error("Failed to load interview prep sessions.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = async () => {
    try {
      const newPrep = await CareerApi.saveInterviewPrep(userId, {
        company: "Target Employer",
        jobTitle: "Target Position",
        interviewType: "Behavioral",
        questions: [],
      });
      navigate(`/dashboard/interview-prep/${newPrep.id}`);
    } catch (err) {
      toast.error("Failed to create interview prep session.");
    }
  };

  const handleDelete = async (id, company) => {
    if (!window.confirm(`Delete interview prep for ${company}?`)) return;
    try {
      await CareerApi.deleteInterviewPrep(userId, id);
      toast.success("Interview prep session removed.");
      loadInterviewPreps();
    } catch (err) {
      toast.error("Failed to delete interview prep.");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Interview Preparation</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Practice AI-generated role questions and structure responses using the STAR methodology.
          </p>
        </div>

        <Button size="sm" onClick={handleCreateNew}>
          <Plus className="w-4 h-4 mr-1.5" /> Practice New Session
        </Button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">
          Loading practice sessions...
        </div>
      ) : preps.length === 0 ? (
        <Card className="border-dashed p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg">No Interview Sessions Yet</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Generate customized practice questions for technical and behavioral interviews grounded in your target job.
          </p>
          <Button size="sm" onClick={handleCreateNew}>
            <Plus className="w-4 h-4 mr-1.5" /> Start First Session
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {preps.map((prep) => (
            <Card key={prep.id} className="hover:border-primary/40 transition-all flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-600">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-muted">
                    {prep.interviewType || "Behavioral"}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-base hover:underline">
                    <Link to={`/dashboard/interview-prep/${prep.id}`}>{prep.jobTitle}</Link>
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <Building className="w-3.5 h-3.5" /> {prep.company}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t">
                  <span>{prep.questions?.length || 0} Questions</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />{" "}
                    {new Date(prep.updatedAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                    <Link to={`/dashboard/interview-prep/${prep.id}`}>Practice Questions</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-rose-600 hover:text-rose-700"
                    onClick={() => handleDelete(prep.id, prep.company)}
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
