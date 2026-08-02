import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MoreVertical,
  Loader2Icon,
  Copy,
  Edit,
  Eye,
  Trash2,
  FileText,
  CheckCircle2,
  Clock,
  Pencil,
  AlertCircle,
  LayoutTemplate,
  Share2,
  Globe,
  BarChart2,
  Languages,
  Linkedin,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import GlobalApi from './../../../service/GlobalApi';
import { toast } from 'sonner';
import { calculateResumeCompletion } from '@/lib/resumeModel';
import { useUser } from '@clerk/react';
import { getTemplateById } from '@/templates/registry';

import ShareResumeModal from '@/components/modals/ShareResumeModal';
import PortfolioGeneratorModal from '@/components/modals/PortfolioGeneratorModal';
import ResumeAnalyticsModal from '@/components/modals/ResumeAnalyticsModal';
import TranslateResumeModal from '@/components/modals/TranslateResumeModal';
import ExportToLinkedInModal from '@/components/modals/ExportToLinkedInModal';

function ResumeCardItem({ resume, refreshData }) {
  const navigate = useNavigate();
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || user?.email;

  const [openAlert, setOpenAlert] = useState(false);
  const [openRename, setOpenRename] = useState(false);
  const [newTitle, setNewTitle] = useState(resume?.title || '');
  const [loading, setLoading] = useState(false);

  // New Modals State
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [analyticsModalOpen, setAnalyticsModalOpen] = useState(false);
  const [translateModalOpen, setTranslateModalOpen] = useState(false);
  const [linkedInModalOpen, setLinkedInModalOpen] = useState(false);

  const completion = calculateResumeCompletion(resume);
  const templateMeta = getTemplateById(resume?.templateId);

  const onDelete = () => {
    setLoading(true);
    GlobalApi.DeleteResumeById(resume.documentId, userEmail)
      .then(() => {
        toast.success('Resume deleted successfully.');
        refreshData();
      })
      .catch((error) => {
        console.error('Failed to delete resume:', error);
        toast.error(error?.message || 'Failed to delete resume.');
      })
      .finally(() => {
        setLoading(false);
        setOpenAlert(false);
      });
  };

  const onDuplicate = () => {
    setLoading(true);
    GlobalApi.DuplicateResumeById(resume.documentId, userEmail)
      .then((resp) => {
        toast.success('Resume duplicated successfully.');
        refreshData();
        const dupId = resp.data.data.documentId;
        if (dupId) {
          navigate(`/dashboard/resume/${dupId}/edit`);
        }
      })
      .catch((error) => {
        console.error('Failed to duplicate resume:', error);
        toast.error(error?.message || 'Failed to duplicate resume.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const onRename = () => {
    if (!newTitle.trim()) {
      toast.error('Title cannot be empty.');
      return;
    }
    setLoading(true);
    GlobalApi.RenameResumeById(resume.documentId, newTitle.trim(), userEmail)
      .then(() => {
        toast.success('Resume renamed successfully.');
        refreshData();
        setOpenRename(false);
      })
      .catch((error) => {
        console.error('Failed to rename resume:', error);
        toast.error(error?.message || 'Failed to rename resume.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const formattedDate = resume.updatedAt
    ? new Date(resume.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all overflow-hidden">
      {/* Header Banner */}
      <Link to={`/dashboard/resume/${resume.documentId}/edit`}>
        <div
          className="h-32 p-4 relative flex flex-col justify-between transition-opacity group-hover:opacity-95 cursor-pointer"
          style={{
            background: `linear-gradient(135deg, ${resume?.themeColor || '#9f5bff'}22 0%, ${
              resume?.themeColor || '#9f5bff'
            }44 100%)`,
            borderTop: `4px solid ${resume?.themeColor || '#9f5bff'}`,
          }}
        >
          <div className="flex justify-between items-start">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 shadow-xs backdrop-blur-xs">
              {completion.status === 'COMPLETE' ? (
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              ) : (
                <Clock className="h-3 w-3 text-amber-500" />
              )}
              {completion.status} ({completion.percentage}%)
            </span>
            <span className="text-[10px] text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/80 px-2 py-0.5 rounded font-semibold border border-slate-200/50 dark:border-slate-800/50">
              {templateMeta?.name || 'Standard'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-xs shrink-0"
              style={{ backgroundColor: resume?.themeColor || '#9f5bff' }}
            >
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {resume.title}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {resume.targetJobTitle || resume.jobTitle || 'No title set'}
              </p>
            </div>
          </div>
        </div>
      </Link>

      {/* Card Content & Action Bar */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
        <span className="text-[11px] text-slate-400">Edited {formattedDate}</span>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs gap-1"
            onClick={() => navigate(`/dashboard/resume/${resume.documentId}/edit`)}
          >
            <Edit className="h-3.5 w-3.5" /> Edit
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate(`/dashboard/resume/${resume.documentId}/edit`)}>
                <Edit className="h-3.5 w-3.5 mr-2" /> Edit Resume
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`/dashboard/resume/${resume.documentId}/edit`)}>
                <LayoutTemplate className="h-3.5 w-3.5 mr-2" /> Change Template
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`/my-resume/${resume.documentId}/view`)}>
                <Eye className="h-3.5 w-3.5 mr-2" /> View / Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShareModalOpen(true)}>
                <Share2 className="h-3.5 w-3.5 mr-2 text-indigo-500" /> Share & Public Link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLinkedInModalOpen(true)}>
                <Linkedin className="h-3.5 w-3.5 mr-2 text-sky-600 fill-current" /> Export to LinkedIn
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPortfolioModalOpen(true)}>
                <Globe className="h-3.5 w-3.5 mr-2 text-emerald-500" /> Portfolio Website
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setAnalyticsModalOpen(true)}>
                <BarChart2 className="h-3.5 w-3.5 mr-2 text-sky-500" /> Resume Analytics
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTranslateModalOpen(true)}>
                <Languages className="h-3.5 w-3.5 mr-2 text-purple-500" /> AI Translate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDuplicate} disabled={loading}>
                <Copy className="h-3.5 w-3.5 mr-2" /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setNewTitle(resume.title || '');
                  setOpenRename(true);
                }}
              >
                <Pencil className="h-3.5 w-3.5 mr-2" /> Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setOpenAlert(true)}
                className="text-red-600 dark:text-red-400 focus:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Rename Dialog */}
      <Dialog open={openRename} onOpenChange={setOpenRename}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename Resume</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Resume Title
            </label>
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Senior Frontend Resume"
              maxLength={80}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setOpenRename(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={onRename} disabled={loading}>
              {loading ? <Loader2Icon className="h-4 w-4 animate-spin mr-1" /> : 'Save Title'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert Dialog */}
      <AlertDialog open={openAlert} onOpenChange={setOpenAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" /> Delete Resume
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong className="text-slate-800 dark:text-slate-200">&quot;{resume.title}&quot;</strong>?
              This action cannot be undone and will permanently remove this resume from your account. Your account will remain active.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setOpenAlert(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              disabled={loading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {loading ? <Loader2Icon className="h-4 w-4 animate-spin" /> : 'Delete Resume'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Feature Modals */}
      <ShareResumeModal open={shareModalOpen} onOpenChange={setShareModalOpen} resume={resume} />
      <PortfolioGeneratorModal open={portfolioModalOpen} onOpenChange={setPortfolioModalOpen} resume={resume} />
      <ResumeAnalyticsModal open={analyticsModalOpen} onOpenChange={setAnalyticsModalOpen} resume={resume} />
      <TranslateResumeModal
        open={translateModalOpen}
        onOpenChange={setTranslateModalOpen}
        resume={resume}
        onTranslated={() => refreshData && refreshData()}
      />
      <ExportToLinkedInModal
        open={linkedInModalOpen}
        onOpenChange={setLinkedInModalOpen}
        resume={resume}
      />
    </div>
  );
}

export default ResumeCardItem;
