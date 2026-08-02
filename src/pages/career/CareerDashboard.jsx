import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/react";
import { Link, useNavigate } from "react-router-dom";
import { CareerApi, APPLICATION_STATUSES } from "@/service/CareerApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import AddApplicationModal from "@/components/career/AddApplicationModal";
import CareerProfileModal from "@/components/career/CareerProfileModal";
import CareerCoachPage from "./CareerCoachPage";
import RoleRecommendationsPage from "./RoleRecommendationsPage";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Briefcase,
  FileText,
  MessageSquare,
  Sparkles,
  Plus,
  User,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  Building,
  Target,
  Search,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

export default function CareerDashboard() {
  const { user } = useUser();
  const navigate = useNavigate();
  const userId = user?.id || user?.primaryEmailAddress?.emailAddress || "default_user";
  const userEmail = user?.primaryEmailAddress?.emailAddress || userId;

  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [coverLetters, setCoverLetters] = useState([]);
  const [interviewPreps, setInterviewPreps] = useState([]);
  const [profile, setProfile] = useState(null);
  const [activities, setActivities] = useState([]);

  const [addAppModalOpen, setAddAppModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [userId]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [appsData, lettersData, prepsData, profData, actData] = await Promise.all([
        CareerApi.getApplications(userId),
        CareerApi.getCoverLetters(userId),
        CareerApi.getInterviewPreps(userId),
        CareerApi.getCareerProfile(userId),
        CareerApi.getActivities(userId),
      ]);
      setApplications(appsData || []);
      setCoverLetters(lettersData || []);
      setInterviewPreps(prepsData || []);
      setProfile(profData);
      setActivities(actData || []);
    } catch (err) {
      console.error("Error loading career dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const activeAppsCount = applications.filter((a) =>
    ["PREPARING", "APPLIED", "SCREENING", "INTERVIEW"].includes(a.status)
  ).length;

  const interviewsCount = applications.filter((a) => a.status === "INTERVIEW").length;
  const offersCount = applications.filter((a) => a.status === "OFFER" || a.status === "ACCEPTED").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-primary/10 text-primary border border-primary/20">
              Career Workspace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome, {user?.firstName || "Professional"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage job applications, tailor resumes, draft cover letters, and prepare for interviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setProfileModalOpen(true)}>
            <User className="w-4 h-4 mr-2 text-primary" /> Career Profile
          </Button>
          <Button size="sm" onClick={() => setAddAppModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Track Application
          </Button>
        </div>
      </div>

      {/* Target Role & Profile Card */}
      {profile && (
        <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  <span className="text-xs uppercase font-bold tracking-wider text-primary">Target Goal</span>
                </div>
                <h2 className="text-xl font-bold text-foreground">{profile.targetJobTitle}</h2>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground pt-1">
                  <span>📍 {profile.preferredLocations || "Flexible"}</span>
                  <span>💼 {profile.careerLevel}</span>
                  <span>💰 {profile.salaryPreference || "Not specified"}</span>
                  <span>⚡ {profile.workPreference}</span>
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={() => setProfileModalOpen(true)}>
                Edit Profile Preferences
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs Bar */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid grid-cols-3 max-w-md">
          <TabsTrigger value="overview">Pipeline Overview</TabsTrigger>
          <TabsTrigger value="coach">AI Career Coach</TabsTrigger>
          <TabsTrigger value="roles">Role Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* KPI Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Active Applications</p>
                  <p className="text-2xl font-bold mt-1">{activeAppsCount}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">In active pipeline</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 rounded-xl">
                  <Briefcase className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Interviews</p>
                  <p className="text-2xl font-bold mt-1">{interviewsCount}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Scheduled or active</p>
                </div>
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-xl">
                  <MessageSquare className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Job Offers</p>
                  <p className="text-2xl font-bold mt-1">{offersCount}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Offers & accepts</p>
                </div>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-xl">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Cover Letters</p>
                  <p className="text-2xl font-bold mt-1">{coverLetters.length}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Tailored documents</p>
                </div>
                <div className="p-3 bg-purple-50 dark:bg-purple-950/40 text-purple-600 rounded-xl">
                  <FileText className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Shortcut Banners */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/dashboard/career/job-search" className="group">
              <Card className="h-full hover:border-primary/50 transition-all cursor-pointer bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/60">
                <CardContent className="p-5 flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600">
                    <Search className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors flex items-center gap-1">
                      AI Job Search & Match <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Discover & match opportunities tailored for Teachers, Nurses, Accountants, Drivers & all professions.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to="/dashboard/career/recruiter-simulator" className="group">
              <Card className="h-full hover:border-primary/50 transition-all cursor-pointer bg-purple-50/40 dark:bg-purple-950/20 border-purple-200/60">
                <CardContent className="p-5 flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-600">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors flex items-center gap-1">
                      Recruiter Simulator <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Audit your CV from an executive hiring director&apos;s perspective before submitting.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to="/dashboard/career/document-center" className="group">
              <Card className="h-full hover:border-primary/50 transition-all cursor-pointer bg-blue-50/40 dark:bg-blue-950/20 border-blue-200/60">
                <CardContent className="p-5 flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors flex items-center gap-1">
                      AI Document Center <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Generate SOPs, Motivation Letters, References, Resignations & 12+ workplace docs.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Expanded Career Features Grid */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">All AI Career Suite Tools</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <Link to="/dashboard/career/timeline" className="p-3 border rounded-xl bg-card hover:border-primary transition-all flex flex-col items-center text-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600"><TrendingUp className="w-4 h-4" /></div>
                <span className="font-semibold">Career Timeline</span>
              </Link>
              <Link to="/dashboard/career/skill-roadmaps" className="p-3 border rounded-xl bg-card hover:border-primary transition-all flex flex-col items-center text-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600"><Target className="w-4 h-4" /></div>
                <span className="font-semibold">Skill Roadmaps</span>
              </Link>
              <Link to="/dashboard/career/freelancer" className="p-3 border rounded-xl bg-card hover:border-primary transition-all flex flex-col items-center text-center gap-2">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600"><Briefcase className="w-4 h-4" /></div>
                <span className="font-semibold">Freelancer Bios</span>
              </Link>
              <Link to="/dashboard/career/international" className="p-3 border rounded-xl bg-card hover:border-primary transition-all flex flex-col items-center text-center gap-2">
                <div className="p-2 rounded-lg bg-cyan-50 dark:bg-cyan-950 text-cyan-600"><Search className="w-4 h-4" /></div>
                <span className="font-semibold">Global Resumes</span>
              </Link>
              <Link to="/dashboard/career/certifications" className="p-3 border rounded-xl bg-card hover:border-primary transition-all flex flex-col items-center text-center gap-2">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600"><Sparkles className="w-4 h-4" /></div>
                <span className="font-semibold">Certifications</span>
              </Link>
              <Link to="/dashboard/career/salary" className="p-3 border rounded-xl bg-card hover:border-primary transition-all flex flex-col items-center text-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600"><TrendingUp className="w-4 h-4" /></div>
                <span className="font-semibold">Salary Market</span>
              </Link>
            </div>
          </div>

          {/* Applications List & Recent Activity Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold tracking-tight">Recent Applications</h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/dashboard/applications" className="text-xs">
                    View All ({applications.length}) <ChevronRight className="w-3 h-3 ml-1" />
                  </Link>
                </Button>
              </div>

              {applications.length === 0 ? (
                <Card className="border-dashed p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-base">No Applications Tracked Yet</h3>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    Start by adding target job postings. You can tailor resumes, generate cover letters, and track interview progress for each position.
                  </p>
                  <Button size="sm" onClick={() => setAddAppModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Track First Application
                  </Button>
                </Card>
              ) : (
                <div className="space-y-3">
                  {applications.slice(0, 5).map((app) => {
                    const statusMeta = APPLICATION_STATUSES.find((s) => s.id === app.status) || APPLICATION_STATUSES[0];
                    return (
                      <Card key={app.id} className="hover:border-primary/40 transition-colors">
                        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-md border ${statusMeta.color}`}>
                                {statusMeta.label}
                              </span>
                              <span className="text-xs text-muted-foreground">{app.workMode}</span>
                            </div>
                            <h3 className="font-semibold text-base">
                              <Link to={`/dashboard/applications/${app.id}`} className="hover:underline">
                                {app.jobTitle}
                              </Link>
                            </h3>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Building className="w-3.5 h-3.5" /> {app.company}
                              {app.location && <span>• {app.location}</span>}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link to={`/dashboard/applications/${app.id}/tailor`}>
                                <Sparkles className="w-3.5 h-3.5 mr-1 text-primary" /> Tailor
                              </Link>
                            </Button>
                            <Button size="sm" variant="secondary" asChild>
                              <Link to={`/dashboard/applications/${app.id}`}>Details</Link>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight">Recent Activity</h2>
              <Card>
                <CardContent className="p-4">
                  {activities.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      No recent activity logged yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {activities.slice(0, 6).map((act) => (
                        <div key={act.id} className="flex items-start gap-3 text-xs pb-3 border-b last:border-0 last:pb-0">
                          <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                          <div>
                            <p className="font-semibold text-foreground">{act.title}</p>
                            {act.description && <p className="text-muted-foreground mt-0.5">{act.description}</p>}
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {new Date(act.timestamp).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="coach">
          <CareerCoachPage />
        </TabsContent>

        <TabsContent value="roles">
          <RoleRecommendationsPage />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <AddApplicationModal
        open={addAppModalOpen}
        onClose={() => setAddAppModalOpen(false)}
        userId={userId}
        userEmail={userEmail}
        onSaved={loadDashboardData}
      />

      <CareerProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        userId={userId}
        onProfileUpdated={(updated) => setProfile(updated)}
      />
    </div>
  );
}
