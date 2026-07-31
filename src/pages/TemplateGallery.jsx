import React, { useState, useEffect } from 'react';
import { TEMPLATES, TEMPLATE_CATEGORIES } from '@/templates/registry';
import { SAMPLE_RESUME_DATA } from '@/data/sampleResumeData';
import TemplateRenderer from '@/templates/TemplateRenderer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import GlobalApi from '../../service/GlobalApi';
import BillingApi from '@/service/BillingApi';
import { canUseTemplate } from '@/lib/entitlements';
import UpgradeModal from '@/components/custom/UpgradeModal';
import { useUser } from '@clerk/react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import {
  Search,
  Sparkles,
  LayoutTemplate,
  CheckCircle2,
  Eye,
  PlusCircle,
  Check,
  Loader2,
  FileText,
  SlidersHorizontal,
  Lock,
  Crown,
} from 'lucide-react';

export default function TemplateGallery() {
  const { user } = useUser();
  const navigate = useNavigate();
  const userEmail = user?.primaryEmailAddress?.emailAddress || user?.email;

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [userResumes, setUserResumes] = useState([]);
  const [userSub, setUserSub] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(false);

  // Modal States
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [useTemplate, setUseTemplate] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('new');
  const [newResumeTitle, setNewResumeTitle] = useState('');
  const [applying, setApplying] = useState(false);
  const [useSampleDataInPreview, setUseSampleDataInPreview] = useState(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Load user's resumes and subscription if signed in
  useEffect(() => {
    if (userEmail && user) {
      setLoadingResumes(true);
      Promise.all([
        GlobalApi.GetUserResumes(userEmail),
        BillingApi.getSubscription(user.id),
      ])
        .then(([resp, subData]) => {
          setUserResumes(resp?.data?.data || []);
          setUserSub(subData);
        })
        .catch((err) => {
          console.error('Failed to load user data:', err);
        })
        .finally(() => {
          setLoadingResumes(false);
        });
    }
  }, [userEmail, user]);

  const handleSelectTemplate = (tmpl) => {
    const allowed = canUseTemplate(userSub, tmpl.id);
    if (!allowed) {
      setUpgradeModalOpen(true);
      return;
    }
    setUseTemplate(tmpl);
    setNewResumeTitle(`${tmpl.name} Resume`);
  };

  // Filter templates
  const filteredTemplates = TEMPLATES.filter((tmpl) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      tmpl.category === selectedCategory ||
      tmpl.tags.includes(selectedCategory);

    const matchesSearch =
      !searchQuery.trim() ||
      tmpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  // Handle "Use Template" action
  const handleConfirmUseTemplate = () => {
    if (!useTemplate) return;

    if (selectedResumeId === 'new') {
      const title = newResumeTitle.trim() || `${useTemplate.name} Resume`;
      setApplying(true);
      const uuid = uuidv4();

      const data = {
        data: {
          title: title,
          resumeId: uuid,
          userEmail: userEmail || 'demo@aichef.app',
          userName: user?.fullName || 'Demo User',
          templateId: useTemplate.id,
          themeColor: useTemplate.defaultDesignSettings.themeColor,
          designSettings: useTemplate.defaultDesignSettings,
        },
      };

      GlobalApi.CreateNewResume(data)
        .then((resp) => {
          toast.success(`Created "${title}" with "${useTemplate.name}" template!`);
          const docId = resp?.data?.data?.documentId;
          if (docId) {
            navigate(`/dashboard/resume/${docId}/edit`);
          }
        })
        .catch((err) => {
          console.error('Failed to create resume:', err);
          toast.error('Failed to create resume.');
        })
        .finally(() => {
          setApplying(false);
          setUseTemplate(null);
        });
    } else {
      // Apply to existing resume
      setApplying(true);
      GlobalApi.UpdateResumeDetail(selectedResumeId, {
        data: {
          templateId: useTemplate.id,
          designSettings: useTemplate.defaultDesignSettings,
        },
      })
        .then(() => {
          toast.success(`Applied "${useTemplate.name}" to your resume! Zero content loss.`);
          navigate(`/dashboard/resume/${selectedResumeId}/edit`);
        })
        .catch((err) => {
          console.error('Failed to update resume template:', err);
          toast.error('Failed to update template.');
        })
        .finally(() => {
          setApplying(false);
          setUseTemplate(null);
        });
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-950 p-6 sm:p-10 rounded-2xl text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" /> Phase 3 — Template Engine Active
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Professional Resume & CV Templates
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Choose from 15+ ATS-compliant, print-ready resume designs. Switch templates anytime with{' '}
            <strong className="text-emerald-400">zero content loss</strong>.
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search templates, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((tmpl) => (
          <div
            key={tmpl.id}
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
          >
            {/* Template Card Visual Preview Thumbnail */}
            <div className="relative h-64 bg-slate-100 dark:bg-slate-950 overflow-hidden border-b border-slate-100 dark:border-slate-800 p-2 group-hover:bg-slate-200/50 transition-colors">
              <div className="w-full h-full rounded-lg overflow-hidden shadow-xs pointer-events-none transform group-hover:scale-[1.02] transition-transform duration-300 origin-top">
                <TemplateRenderer
                  templateId={tmpl.id}
                  resume={{ ...SAMPLE_RESUME_DATA, templateId: tmpl.id }}
                  scale={0.5}
                />
              </div>

              {/* Hover Overlay Action */}
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3 p-4">
                <Button
                  size="sm"
                  variant="secondary"
                  className="gap-1.5 text-xs font-semibold shadow-md"
                  onClick={() => setPreviewTemplate(tmpl)}
                >
                  <Eye className="h-4 w-4" /> Live Preview
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5 text-xs font-semibold shadow-md"
                  onClick={() => handleSelectTemplate(tmpl)}
                >
                  {tmpl.isPremium && !canUseTemplate(userSub, tmpl.id) ? (
                    <>
                      <Lock className="h-4 w-4 text-amber-300" /> Unlock Pro
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" /> Use Template
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Template Info Content */}
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary transition-colors flex items-center gap-2">
                    <span>{tmpl.name}</span>
                    {tmpl.isPremium && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center gap-0.5">
                        <Crown className="w-3 h-3" /> PRO
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{tmpl.description}</p>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">
                  {tmpl.category}
                </span>
                {tmpl.isAtsFriendly && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> ATS Friendly
                  </span>
                )}
                {tmpl.isTwoColumn && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 font-semibold text-indigo-600 dark:text-indigo-400">
                    2-Column Layout
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 1. Full Live Preview Modal */}
      {previewTemplate && (
        <Dialog open={Boolean(previewTemplate)} onOpenChange={() => setPreviewTemplate(null)}>
          <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 overflow-hidden">
            <DialogHeader className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-row items-center justify-between shrink-0">
              <div>
                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                  <LayoutTemplate className="h-5 w-5 text-primary" /> {previewTemplate.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  {previewTemplate.description}
                </DialogDescription>
              </div>

              <div className="flex items-center gap-3">
                {userResumes.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs gap-1"
                    onClick={() => setUseSampleDataInPreview(!useSampleDataInPreview)}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {useSampleDataInPreview ? 'View With My Resume Data' : 'View With Sample Data'}
                  </Button>
                )}

                <Button
                  size="sm"
                  onClick={() => {
                    setUseTemplate(previewTemplate);
                    setNewResumeTitle(`${previewTemplate.name} Resume`);
                    setPreviewTemplate(null);
                  }}
                  className="gap-1.5"
                >
                  <Check className="h-4 w-4" /> Use This Template
                </Button>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-200/50 dark:bg-slate-950 flex justify-center">
              <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden p-2">
                <TemplateRenderer
                  templateId={previewTemplate.id}
                  resume={
                    useSampleDataInPreview || userResumes.length === 0
                      ? { ...SAMPLE_RESUME_DATA, templateId: previewTemplate.id }
                      : { ...userResumes[0], templateId: previewTemplate.id }
                  }
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* 2. "Use Template" Action Dialog */}
      {useTemplate && (
        <Dialog open={Boolean(useTemplate)} onOpenChange={() => setUseTemplate(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-primary" /> Use &quot;{useTemplate.name}&quot;
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Choose whether to create a new resume or apply this design to an existing resume.
              </DialogDescription>
            </DialogHeader>

            <div className="py-3 space-y-4">
              {/* Option 1: Create New */}
              <div
                onClick={() => setSelectedResumeId('new')}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedResumeId === 'new'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-semibold text-xs text-slate-900 dark:text-slate-100">
                  <span className="flex items-center gap-2">
                    <PlusCircle className="h-4 w-4 text-primary" /> Create New Resume
                  </span>
                  {selectedResumeId === 'new' && <Check className="h-4 w-4 text-primary" />}
                </div>

                {selectedResumeId === 'new' && (
                  <div className="mt-3 space-y-1">
                    <label className="text-[11px] text-slate-500 font-medium">New Resume Title</label>
                    <Input
                      value={newResumeTitle}
                      onChange={(e) => setNewResumeTitle(e.target.value)}
                      placeholder="e.g. Senior Frontend Engineer"
                      className="text-xs"
                    />
                  </div>
                )}
              </div>

              {/* Option 2: Apply to Existing Resume */}
              {userResumes.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Or Apply to an Existing Resume:
                  </label>

                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {userResumes.map((res) => {
                      const isSelected = selectedResumeId === res.documentId;
                      return (
                        <div
                          key={res.documentId}
                          onClick={() => setSelectedResumeId(res.documentId)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? 'border-primary bg-primary/5 ring-1 ring-primary'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-slate-400" />
                            <div>
                              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                {res.title}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Current template: {res.templateId || 'Default'}
                              </p>
                            </div>
                          </div>

                          {isSelected && <Check className="h-4 w-4 text-primary" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setUseTemplate(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleConfirmUseTemplate} disabled={applying}>
                {applying ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : 'Confirm & Continue'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <UpgradeModal
        open={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        recommendedPlan="pro"
        title="Premium Template Locked"
        description="Upgrade your account to Pro or Premium to unlock all executive, corporate, and creative resume templates."
      />
    </div>
  );
}
