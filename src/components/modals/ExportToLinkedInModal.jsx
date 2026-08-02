import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Linkedin,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Sparkles,
  Globe,
  FileText,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getResumePublicSettings,
  updateResumePublicSettings,
} from '@/lib/publicService';

export function ExportToLinkedInModal({ open, onOpenChange, resume, resumes = [] }) {
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);
  const [postTone, setPostTone] = useState('openToWork');
  const [customPostText, setCustomPostText] = useState('');

  // Active resume object
  const activeResume =
    resume ||
    resumes.find((r) => (r.documentId || r.id) === selectedResumeId) ||
    resumes[0] ||
    null;

  const activeResumeId = activeResume?.documentId || activeResume?.resumeId || activeResume?.id;

  const [settings, setSettings] = useState(() =>
    activeResumeId ? getResumePublicSettings(activeResumeId) : { isPublic: true, slug: activeResumeId }
  );

  useEffect(() => {
    if (activeResumeId) {
      const pubSettings = getResumePublicSettings(activeResumeId);
      // Auto-enable public link if disabled for seamless sharing experience
      if (!pubSettings.isPublic) {
        const updated = updateResumePublicSettings(activeResumeId, { isPublic: true });
        setSettings(updated);
      } else {
        setSettings(pubSettings);
      }
    }
  }, [activeResumeId, open]);

  const candidateName =
    `${activeResume?.firstName || ''} ${activeResume?.lastName || ''}`.trim() ||
    activeResume?.title ||
    'Professional';
  const targetRole =
    activeResume?.jobTitle || activeResume?.targetJobTitle || 'Professional Role';

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const publicUrl = `${baseUrl}/r/${settings?.slug || activeResumeId || ''}`;

  useEffect(() => {
    const templates = {
      openToWork: `🚀 I'm excited to share that I am actively seeking new opportunities as a ${targetRole}!\n\nCheck out my interactive, finalized resume here: ${publicUrl}\n\nFeel free to connect or reach out directly if you have any relevant opportunities. #OpenToWork #Career #${targetRole.replace(/\s+/g, '')} #JobSearch`,
      updatedCv: `✨ Just updated my official resume highlighting my recent work and projects in ${targetRole}.\n\nView my interactive digital resume here: ${publicUrl}\n\n#ProfessionalDevelopment #Resume #${targetRole.replace(/\s+/g, '')}`,
      networking: `💼 Proud to share my updated resume and portfolio profile as a ${targetRole}.\n\nExplore my experience, technical skills, and key achievements: ${publicUrl}\n\n#Career #Networking #TechCareers`,
    };
    setCustomPostText(templates[postTone] || templates.openToWork);
  }, [postTone, activeResumeId, publicUrl, targetRole]);

  if (!open) return null;

  const handleCopyLink = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    toast.success('Public resume link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyPost = () => {
    if (!customPostText) return;
    navigator.clipboard.writeText(customPostText);
    setCopiedPost(true);
    toast.success('LinkedIn post copy and public link copied to clipboard!');
    setTimeout(() => setCopiedPost(false), 2000);
  };

  const handleShareToLinkedIn = () => {
    if (!publicUrl) return;
    // Copy the post text first for easy pasting on LinkedIn
    navigator.clipboard.writeText(customPostText);
    toast.info('Post text copied! Opening LinkedIn sharing dialog...', { duration: 3000 });

    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`;
    window.open(shareUrl, '_blank', 'width=650,height=600,scrollbars=yes');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2.5 text-sky-700 dark:text-sky-400">
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Linkedin className="w-6 h-6 fill-current" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Export & Share to LinkedIn
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                Generate a shareable public URL and custom post to showcase your resume on LinkedIn.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Resume Selection if multiple available and no fixed resume passed */}
          {!resume && resumes.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Resume to Share
              </label>
              <select
                value={selectedResumeId || activeResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {resumes.map((r) => (
                  <option key={r.documentId || r.id} value={r.documentId || r.id}>
                    {r.title} ({r.jobTitle || 'No Job Title'})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Shareable Public URL Box */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Globe className="w-4 h-4 text-emerald-500" /> Public Shareable Resume Link
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Publicly Accessible
              </span>
            </div>

            <div className="flex gap-2">
              <Input
                value={publicUrl}
                readOnly
                className="text-xs font-mono bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              />
              <Button
                size="sm"
                onClick={handleCopyLink}
                variant="outline"
                className="shrink-0 gap-1.5 text-xs font-semibold border-slate-200 dark:border-slate-800"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? 'Copied' : 'Copy URL'}
              </Button>
            </div>
          </div>

          {/* LinkedIn Post Tone Preset Picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> LinkedIn Post Template
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPostTone('openToWork')}
                className={`p-2 rounded-xl text-xs font-medium border text-left transition-all ${
                  postTone === 'openToWork'
                    ? 'bg-sky-500/10 border-sky-500 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                🚀 Open To Work
              </button>
              <button
                type="button"
                onClick={() => setPostTone('updatedCv')}
                className={`p-2 rounded-xl text-xs font-medium border text-left transition-all ${
                  postTone === 'updatedCv'
                    ? 'bg-sky-500/10 border-sky-500 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                ✨ Resume Update
              </button>
              <button
                type="button"
                onClick={() => setPostTone('networking')}
                className={`p-2 rounded-xl text-xs font-medium border text-left transition-all ${
                  postTone === 'networking'
                    ? 'bg-sky-500/10 border-sky-500 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                💼 Career Showcase
              </button>
            </div>

            <Textarea
              rows={4}
              value={customPostText}
              onChange={(e) => setCustomPostText(e.target.value)}
              className="text-xs resize-none font-sans"
              placeholder="Write your LinkedIn post caption..."
            />
          </div>

          {/* Visual LinkedIn Link Preview Card */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/40 space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Linkedin className="w-3 h-3 text-sky-600" /> LinkedIn Link Preview Card
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                  {candidateName} — Finalized Resume
                </div>
                <div className="text-[11px] text-slate-500 truncate">{targetRole} • AimnexTech Verified Public CV</div>
                <div className="text-[10px] text-sky-600 dark:text-sky-400 font-mono truncate">{publicUrl}</div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs"
          >
            Cancel
          </Button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyPost}
              className="text-xs font-semibold gap-1.5 w-full sm:w-auto"
            >
              {copiedPost ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPost ? 'Copied Post' : 'Copy Caption & Link'}
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleShareToLinkedIn}
              className="bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-semibold gap-1.5 w-full sm:w-auto shadow-md"
            >
              <Linkedin className="w-4 h-4 fill-current" /> Share on LinkedIn
              <ExternalLink className="w-3 h-3 opacity-80" />
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ExportToLinkedInModal;
