import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/react";
import { Link } from "react-router-dom";
import { CareerApi, APPLICATION_STATUSES } from "@/service/CareerApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AddApplicationModal from "@/components/career/AddApplicationModal";
import CareerDocumentModal from "@/components/modals/CareerDocumentModal";
import { toast } from "sonner";
import {
  Briefcase,
  Plus,
  Search,
  LayoutGrid,
  List,
  Building,
  MapPin,
  Calendar,
  Sparkles,
  FileText,
  ExternalLink,
  Trash2,
  Edit,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function ApplicationsTracker() {
  const { user } = useUser();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";
  const userEmail = user?.primaryEmailAddress?.emailAddress || userId;

  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" | "list"

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    loadApplications();
  }, [userId]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const data = await CareerApi.getApplications(userId);
      setApplications(data || []);
    } catch (err) {
      toast.error("Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const app = applications.find((a) => String(a.id) === String(appId));
      if (!app) return;
      const updated = await CareerApi.saveApplication(userId, {
        ...app,
        status: newStatus,
        timeline: [
          ...(app.timeline || []),
          {
            id: "tl_" + Date.now(),
            type: "STATUS_CHANGED",
            title: `Status changed to ${newStatus}`,
            date: new Date().toISOString(),
            description: `Moved from ${app.status} to ${newStatus}`,
          },
        ],
      });
      toast.success(`Moved to ${newStatus}`);
      loadApplications();
    } catch (err) {
      toast.error("Failed to update status.");
    }
  };

  const handleDelete = async (appId, company) => {
    if (!window.confirm(`Are you sure you want to delete application for ${company}?`)) return;
    try {
      await CareerApi.deleteApplication(userId, appId);
      toast.success("Application removed.");
      loadApplications();
    } catch (err) {
      toast.error("Failed to delete application.");
    }
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.location && app.location.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Job Application Tracker</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage target jobs across pipeline stages, tailor resumes, and record interview notes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded-lg p-0.5 bg-muted/40">
            <Button
              variant={viewMode === "kanban" ? "secondary" : "ghost"}
              size="sm"
              className="h-8 px-2.5 text-xs"
              onClick={() => setViewMode("kanban")}
            >
              <LayoutGrid className="w-3.5 h-3.5 mr-1" /> Pipeline
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="sm"
              className="h-8 px-2.5 text-xs"
              onClick={() => setViewMode("list")}
            >
              <List className="w-3.5 h-3.5 mr-1" /> Table
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={() => setDocModalOpen(true)} className="gap-1.5 text-xs">
            <FileText className="w-3.5 h-3.5 text-indigo-600" /> AI Email / Letter
          </Button>
          <Button size="sm" onClick={() => { setSelectedApp(null); setAddModalOpen(true); }}>
            <Plus className="w-4 h-4 mr-1.5" /> Track Job
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search company, title, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-muted-foreground" />
          <select
            className="h-9 px-3 text-xs rounded-md border bg-background"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses ({applications.length})</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({applications.filter((a) => a.status === s.id).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">
          Loading job applications...
        </div>
      ) : filteredApps.length === 0 ? (
        <Card className="border-dashed p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg">No Applications Found</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {searchQuery || statusFilter !== "ALL"
              ? "No job applications match your search filter."
              : "Track your first target position to start organizing your career pipeline."}
          </p>
          <Button size="sm" onClick={() => { setSelectedApp(null); setAddModalOpen(true); }}>
            <Plus className="w-4 h-4 mr-1.5" /> Add Application
          </Button>
        </Card>
      ) : viewMode === "kanban" ? (
        /* Kanban Pipeline View */
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {["SAVED", "PREPARING", "APPLIED", "INTERVIEW", "OFFER"].map((statusKey) => {
            const colStatus = APPLICATION_STATUSES.find((s) => s.id === statusKey);
            const colApps = filteredApps.filter((a) => a.status === statusKey);

            return (
              <div key={statusKey} className="bg-muted/30 rounded-xl p-3 border space-y-3 min-w-[240px]">
                <div className="flex items-center justify-between pb-1 border-b border-border/50">
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-md border ${colStatus.color}`}>
                    {colStatus.label}
                  </span>
                  <span className="text-xs font-bold text-muted-foreground">{colApps.length}</span>
                </div>

                <div className="space-y-3">
                  {colApps.map((app) => (
                    <Card key={app.id} className="shadow-sm hover:shadow-md transition-shadow relative group">
                      <CardContent className="p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-sm leading-tight hover:text-primary transition-colors">
                            <Link to={`/dashboard/applications/${app.id}`}>{app.jobTitle}</Link>
                          </h4>
                          <button
                            onClick={() => handleDelete(app.id, app.company)}
                            className="text-muted-foreground hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Building className="w-3 h-3" /> {app.company}
                        </p>

                        {app.location && (
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {app.location} ({app.workMode})
                          </p>
                        )}

                        <div className="pt-2 flex items-center justify-between gap-1 border-t border-border/40 text-[11px]">
                          <select
                            className="h-7 px-1.5 rounded text-[11px] border bg-background"
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          >
                            {APPLICATION_STATUSES.map((s) => (
                              <option key={s.id} value={s.id}>
                                Move to {s.label}
                              </option>
                            ))}
                          </select>

                          <Link
                            to={`/dashboard/applications/${app.id}/tailor`}
                            className="p-1 rounded text-primary hover:bg-primary/10"
                            title="Tailor Resume"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {colApps.length === 0 && (
                    <div className="py-8 text-center text-[11px] text-muted-foreground italic">
                      No jobs in {colStatus.label}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table List View */
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b text-muted-foreground font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3">Job Title & Company</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Work Mode</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Deadline</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredApps.map((app) => {
                  const statusMeta = APPLICATION_STATUSES.find((s) => s.id === app.status) || APPLICATION_STATUSES[0];
                  return (
                    <tr key={app.id} className="hover:bg-muted/20">
                      <td className="p-3">
                        <Link to={`/dashboard/applications/${app.id}`} className="font-semibold text-sm hover:underline">
                          {app.jobTitle}
                        </Link>
                        <p className="text-muted-foreground text-xs">{app.company}</p>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-md border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="p-3">{app.workMode}</td>
                      <td className="p-3">{app.location || "N/A"}</td>
                      <td className="p-3">{app.deadline || "None"}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" asChild>
                            <Link to={`/dashboard/applications/${app.id}/tailor`} title="Tailor Resume">
                              <Sparkles className="w-3.5 h-3.5 text-primary" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => { setSelectedApp(app); setAddModalOpen(true); }}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-rose-600 hover:text-rose-700"
                            onClick={() => handleDelete(app.id, app.company)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add / Edit Modal */}
      <AddApplicationModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        userId={userId}
        userEmail={userEmail}
        initialData={selectedApp}
        onSaved={loadApplications}
      />

      <CareerDocumentModal open={docModalOpen} onOpenChange={setDocModalOpen} />
    </div>
  );
}
