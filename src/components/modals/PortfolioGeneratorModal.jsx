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
import { Layout, Globe, ExternalLink, Sparkles, Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import {
  getResumePortfolioConfig,
  saveResumePortfolioConfig,
} from '@/lib/publicService';

export default function PortfolioGeneratorModal({ open, onOpenChange, resume }) {
  if (!resume) return null;

  const resumeId = resume.documentId || resume.resumeId || resume.id;
  const [config, setConfig] = useState(() => getResumePortfolioConfig(resumeId));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setConfig(getResumePortfolioConfig(resumeId));
    }
  }, [open, resumeId]);

  const portfolioUrl = `${window.location.origin}/portfolio/${config.slug}`;

  const handleSaveConfig = () => {
    saveResumePortfolioConfig(resumeId, config);
    toast.success('Portfolio website configuration saved!');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(portfolioUrl);
    setCopied(true);
    toast.success('Portfolio website URL copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Layout className="h-5 w-5 text-indigo-600" /> Portfolio Website Generator
          </DialogTitle>
          <DialogDescription>
            Instantly turn <strong>"{resume.title}"</strong> into a sleek, standalone personal portfolio website.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Portfolio Theme</label>
              <select
                value={config.theme}
                onChange={(e) => setConfig({ ...config, theme: e.target.value })}
                className="w-full h-9 px-3 rounded-md border text-xs bg-background text-foreground"
              >
                <option value="modern-developer">Modern Developer (Dark Accent)</option>
                <option value="executive-minimal">Executive Minimal (Clean Slate)</option>
                <option value="creative-studio">Creative Studio (Vibrant)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Custom URL Slug</label>
              <Input
                value={config.slug}
                onChange={(e) => setConfig({ ...config, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                className="text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hero Tagline / Bio</label>
            <Textarea
              rows={2}
              placeholder="e.g. Building high-performance distributed web applications and modern cloud APIs."
              value={config.customTagline}
              onChange={(e) => setConfig({ ...config, customTagline: e.target.value })}
              className="text-xs"
            />
          </div>

          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Social & Personal Links</label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Input
                placeholder="GitHub URL"
                value={config.socialLinks?.github || ''}
                onChange={(e) =>
                  setConfig({ ...config, socialLinks: { ...config.socialLinks, github: e.target.value } })
                }
                className="h-8 text-xs"
              />
              <Input
                placeholder="LinkedIn URL"
                value={config.socialLinks?.linkedin || ''}
                onChange={(e) =>
                  setConfig({ ...config, socialLinks: { ...config.socialLinks, linkedin: e.target.value } })
                }
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border p-3 rounded-xl flex items-center justify-between mt-2">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Portfolio URL</span>
              <p className="text-[11px] text-slate-500 font-mono truncate max-w-[280px]">{portfolioUrl}</p>
            </div>
            <div className="flex gap-1.5">
              <Button size="xs" variant="outline" onClick={handleCopyLink} className="h-8">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
              <a href={portfolioUrl} target="_blank" rel="noopener noreferrer">
                <Button size="xs" className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 gap-1">
                  Preview <ExternalLink className="h-3 w-3" />
                </Button>
              </a>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button size="sm" onClick={handleSaveConfig} className="bg-indigo-600 hover:bg-indigo-700 text-white">
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
