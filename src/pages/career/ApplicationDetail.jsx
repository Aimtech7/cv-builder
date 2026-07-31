import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUser } from "@clerk/react";
import { CareerApi, APPLICATION_STATUSES } from "@/service/CareerApi";
import GlobalApi from "./../../../service/GlobalApi.js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import AddApplicationModal from "@/components/career/AddApplicationModal";
import { toast } from "sonner";
import {
  Briefcase,
  Building,
  MapPin,
  Calendar,
  ExternalLink,
  Sparkles,
  FileText,
  MessageSquare,
  ArrowLeft,
  Edit,
  Edit2,
  Trash2,
  Clock,
  CheckCircle2,
  Save,
  Loader2,
  Plus,
  StickyNote,
  X,
} from "lucide-react";

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";
  const userEmail = user?.primaryEmailAddress?.emailAddress || userId;

  const [loading, setLoading] = useState(true);
  const [app, setApp] = useState(null);
  const [linkedResume, setLinkedResume] = useState(null);
  const [linkedCoverLetter, setLinkedCoverLetter] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Timestamped Notes State
  const [newNoteText, setNewNoteText] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Memoized notes list with backward-compatibility for legacy single notes text string
  const notesList = useMemo(() => {
    if (!app) return [];
    if (Array.isArray(app.applicationNotes)) {
      return app.applicationNotes;
    }
    if (app.notes && typeof app.notes === "string" && app.notes.trim()) {
      return [
        {
          id: "legacy_note_" + (app.id || "1"),
          content: app.notes.trim(),
          createdAt: app.createdAt || new Date().toISOString(),
          updatedAt: app.updatedAt || new Date().toISOString(),
        },
      ];
    }
    return [];
  }, [app]);

  useEffect(() => {
    loadApplicationDetail();
  }, [id, userId]);

  const loadApplicationDetail = async () => {
    setLoading(true);
    try {
      const data = await CareerApi.getApplicationById(userId, id);
      setApp(data);

      // Load associated resume if attached
      if (data.resumeId && userEmail) {
        GlobalApi.GetUserResumes(userEmail)
          .then((res) => {
            const found = res.data?.data?.find(
              (r) => r.documentId === data.resumeId || String(r.id) === String(data.resumeId)
            );
            setLinkedResume(found || null);
          })
          .catch(() => setLinkedResume(null));
      }

      // Load associated cover letter
      CareerApi.getCoverLetters(userId)
        .then((letters) => {
          const found = letters.find((l) => String(l.jobApplicationId) === String(data.id));
          setLinkedCoverLetter(found || null);
        })
        .catch(() => setLinkedCoverLetter(null));
    } catch (err) {
      toast.error(err.message || "Failed to load application detail.");
      navigate("/dashboard/applications");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const updated = await CareerApi.saveApplication(userId, {
        ...app,
        status: newStatus,
        timeline: [
          ...(app.timeline || []),
          {
            id: "tl_" + Date.now(),
            type: "STATUS_CHANGED",
            title: `Moved to ${newStatus}`,
            date: new Date().toISOString(),
            description: `Application status updated manually.`,
          },
        ],
      });
      setApp(updated);
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error("Failed to update status.");
    }
  };

  // Timestamped Note Operations
  const handleAddNote = async (e) => {
    if (e) e.preventDefault();
    if (!newNoteText.trim()) return;

    setSavingNote(true);
    try {
      const now = new Date().toISOString();
      const newNote = {
        id: "note_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        content: newNoteText.trim(),
        createdAt: now,
        updatedAt: now,
      };

      const updatedNotes = [newNote, ...notesList];

      const updatedApp = await CareerApi.saveApplication(userId, {
        ...app,
        applicationNotes: updatedNotes,
        notes: updatedNotes.map((n) => n.content).join("\n---\n"),
      });

      setApp(updatedApp);
      setNewNoteText("");
      toast.success("Timestamped note added.");
    } catch (err) {
      toast.error(err.message || "Failed to add note.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleStartEditNote = (note) => {
    setEditingNoteId(note.id);
    setEditingNoteText(note.content);
  };

  const handleCancelEditNote = () => {
    setEditingNoteId(null);
    setEditingNoteText("");
  };

  const handleSaveEditNote = async (noteId) => {
    if (!editingNoteText.trim()) return;

    setSavingNote(true);
    try {
      const now = new Date().toISOString();
      const updatedNotes = notesList.map((n) =>
        n.id === noteId
          ? { ...n, content: editingNoteText.trim(), updatedAt: now }
          : n
      );

      const updatedApp = await CareerApi.saveApplication(userId, {
        ...app,
        applicationNotes: updatedNotes,
        notes: updatedNotes.map((n) => n.content).join("\n---\n"),
      });

      setApp(updatedApp);
      setEditingNoteId(null);
      setEditingNoteText("");
      toast.success("Note updated.");
    } catch (err) {
      toast.error(err.message || "Failed to update note.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    setSavingNote(true);
    try {
      const updatedNotes = notesList.filter((n) => n.id !== noteId);

      const updatedApp = await CareerApi.saveApplication(userId, {
        ...app,
        applicationNotes: updatedNotes,
        notes: updatedNotes.map((n) => n.content).join("\n---\n"),
      });

      setApp(updatedApp);
      toast.success("Note deleted.");
    } catch (err) {
      toast.error(err.message || "Failed to delete note.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete this application for ${app?.company}?`)) return;
    try {
      await CareerApi.deleteApplication(userId, app.id);
      toast.success("Application deleted.");
      navigate("/dashboard/applications");
    } catch (err) {
      toast.error("Failed to delete application.");
    }
  };

  const handleCreateCoverLetter = async () => {
    try {
      const newLetter = await CareerApi.saveCoverLetter(userId, {
        title: `Cover Letter - ${app.company}`,
        jobApplicationId: app.id,
        company: app.company,
        jobTitle: app.jobTitle,
        resumeId: app.resumeId || null,
        recipientName: "Hiring Manager",
        recipientTitle: "Recruitment Lead",
        tone: "Professional",
        length: "Standard",
        content: "",
      });
      toast.success("Cover letter initialized.");
      navigate(`/dashboard/cover-letters/${newLetter.id}/edit`);
    } catch (err) {
      toast.error("Failed to create cover letter.");
    }
  };

  const handlePrepareInterview = async () => {
    try {
      const preps = await CareerApi.getInterviewPreps(userId);
      let existing = preps.find((p) => String(p.jobApplicationId) === String(app.id));
      if (!existing) {
        existing = await CareerApi.saveInterviewPrep(userId, {
          jobApplicationId: app.id,
          company: app.company,
          jobTitle: app.jobTitle,
          resumeId: app.resumeId || null,
          interviewType: "Behavioral",
          questions: [],
        });
      }
      navigate(`/dashboard/interview-prep/${existing.id}`);
    } catch (err) {
      toast.error("Failed to initialize interview prep.");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
        Loading application details...
      </div>
    );
  }

  if (!app) return null;

  const currentStatus = APPLICATION_STATUSES.find((s) => s.id === app.status) || APPLICATION_STATUSES[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Back Link */}
      <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/applications")} className="text-xs">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Applications
      </Button>

      {/* Main Header Card */}
      <Card className="border-primary/20 bg-card">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${currentStatus.color}`}>
                  {currentStatus.label}
                </span>
                <span className="text-xs font-medium text-muted-foreground">{app.workMode}</span>
                {app.source && <span className="text-xs text-muted-foreground">• Source: {app.source}</span>}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{app.jobTitle}</h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1 font-semibold text-foreground">
                  <Building className="w-4 h-4 text-primary" /> {app.company}
                </span>
                {app.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {app.location}
                  </span>
                )}
                {app.salaryMin && (
                  <span className="flex items-center gap-1">
                    💰 {app.salaryMin} - {app.salaryMax} {app.currency}
                  </span>
                )}
                {app.jobUrl && (
                  <a
                    href={app.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Job Posting Link
                  </a>
                )}
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0">
              <Button size="sm" asChild>
                <Link to={`/dashboard/applications/${app.id}/tailor`}>
                  <Sparkles className="w-4 h-4 mr-1.5" /> Tailor Resume
                </Link>
              </Button>

              <Button size="sm" variant="outline" onClick={handleCreateCoverLetter}>
                <FileText className="w-4 h-4 mr-1.5 text-purple-600" />
                {linkedCoverLetter ? "Edit Cover Letter" : "Create Cover Letter"}
              </Button>

              <Button size="sm" variant="outline" onClick={handlePrepareInterview}>
                <MessageSquare className="w-4 h-4 mr-1.5 text-amber-600" /> Practice Interview
              </Button>

              <Button variant="ghost" size="sm" onClick={() => setEditModalOpen(true)}>
                <Edit className="w-4 h-4" />
              </Button>

              <Button variant="ghost" size="sm" onClick={handleDelete} className="text-rose-600">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grid Layout: Left Job Details & Linked Docs, Right Timeline & Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Job Description & Connected Docs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Description Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Job Description & Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              {app.jobDescription ? (
                <div className="whitespace-pre-wrap text-xs leading-relaxed text-foreground bg-muted/30 p-4 rounded-lg border font-mono">
                  {app.jobDescription}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic py-4">
                  No job description pasted. Edit this application to paste the target job posting for AI tailoring.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Linked Documents Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Associated Documents</CardTitle>
              <CardDescription className="text-xs">
                Resumes and cover letters connected to this job application.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Connected Resume */}
              <div className="flex items-center justify-between p-3.5 border rounded-lg bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-blue-50 dark:bg-blue-950 text-blue-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Associated Resume</p>
                    <p className="text-xs text-muted-foreground">
                      {linkedResume ? (linkedResume.title || "Untitled Resume") : "No specific resume linked yet"}
                    </p>
                  </div>
                </div>

                <Button size="sm" variant="outline" asChild>
                  <Link to={`/dashboard/applications/${app.id}/tailor`}>
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-primary" /> Tailor
                  </Link>
                </Button>
              </div>

              {/* Connected Cover Letter */}
              <div className="flex items-center justify-between p-3.5 border rounded-lg bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-purple-50 dark:bg-purple-950 text-purple-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Cover Letter</p>
                    <p className="text-xs text-muted-foreground">
                      {linkedCoverLetter ? linkedCoverLetter.title : "Not created yet"}
                    </p>
                  </div>
                </div>

                {linkedCoverLetter ? (
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`/dashboard/cover-letters/${linkedCoverLetter.id}/edit`}>Edit Letter</Link>
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={handleCreateCoverLetter}>
                    Create
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Status Pipeline Control, Notes & Timeline */}
        <div className="space-y-6">
          {/* Quick Status Control */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Application Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <select
                className="w-full h-10 px-3 rounded-md border text-xs bg-background font-semibold"
                value={app.status}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    Status: {s.label}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>

          {/* Timestamped Application Notes Card */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                  <StickyNote className="w-4 h-4 text-primary" /> Application Notes
                </CardTitle>
                <CardDescription className="text-[11px] text-muted-foreground mt-0.5">
                  Timestamped logs for calls, recruiter feedback & follow-ups.
                </CardDescription>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {notesList.length} {notesList.length === 1 ? "Note" : "Notes"}
              </span>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Add Note Input Box */}
              <form onSubmit={handleAddNote} className="space-y-2">
                <Textarea
                  rows={3}
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Add a timestamped note (e.g. recruiter phone call details, interview feedback, follow-up deadlines)..."
                  className="text-xs resize-none"
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={savingNote || !newNoteText.trim()}
                    className="text-xs h-8"
                  >
                    {savingNote ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Add Note
                  </Button>
                </div>
              </form>

              {/* List of Timestamped Notes */}
              <div className="space-y-3 pt-2 border-t">
                {notesList.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground space-y-1">
                    <StickyNote className="w-8 h-8 text-muted-foreground/30 mx-auto mb-1" />
                    <p className="text-xs font-medium text-foreground">No notes added yet</p>
                    <p className="text-[11px]">
                      Type a note above to record recruiter discussions, salary details, or interview updates.
                    </p>
                  </div>
                ) : (
                  notesList.map((note) => {
                    const isEditing = editingNoteId === note.id;
                    const createdDateStr = new Date(note.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    });
                    const isEdited = note.updatedAt && note.updatedAt !== note.createdAt;

                    return (
                      <div
                        key={note.id}
                        className="p-3 rounded-lg border bg-muted/20 text-xs space-y-2 transition-all hover:border-muted-foreground/30"
                      >
                        {/* Note Header: Timestamp & Actions */}
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground pb-1 border-b border-border/50">
                          <span className="flex items-center gap-1 font-medium text-foreground/80">
                            <Clock className="w-3 h-3 text-primary shrink-0" /> {createdDateStr}
                            {isEdited && <span className="text-[10px] text-muted-foreground italic">(edited)</span>}
                          </span>

                          {!isEditing && (
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                onClick={() => handleStartEditNote(note)}
                                title="Edit note"
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-rose-500 hover:text-rose-700"
                                onClick={() => handleDeleteNote(note.id)}
                                title="Delete note"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>

                        {/* Note Body or Inline Edit Form */}
                        {isEditing ? (
                          <div className="space-y-2 pt-1">
                            <Textarea
                              rows={3}
                              value={editingNoteText}
                              onChange={(e) => setEditingNoteText(e.target.value)}
                              className="text-xs resize-none"
                            />
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEditNote}
                                className="text-xs h-7 px-2"
                              >
                                <X className="w-3 h-3 mr-1" /> Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleSaveEditNote(note.id)}
                                disabled={savingNote || !editingNoteText.trim()}
                                className="text-xs h-7 px-2.5"
                              >
                                {savingNote ? (
                                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                ) : (
                                  <Save className="w-3 h-3 mr-1" />
                                )}
                                Save
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap text-foreground leading-relaxed pl-0.5 pt-0.5">
                            {note.content}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* Timeline Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Application History Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(app.timeline || []).map((tl) => (
                  <div key={tl.id} className="flex items-start gap-2.5 text-xs pb-2 border-b last:border-0">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">{tl.title}</p>
                      <p className="text-muted-foreground text-[11px]">{tl.description}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {new Date(tl.date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <AddApplicationModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        userId={userId}
        userEmail={userEmail}
        initialData={app}
        onSaved={(updated) => {
          setApp(updated);
          loadApplicationDetail();
        }}
      />
    </div>
  );
}
