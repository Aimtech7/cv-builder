import React, { useState, useContext } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TEMPLATES, TEMPLATE_CATEGORIES } from './registry';
import TemplateRenderer from './TemplateRenderer';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import GlobalApi from '../../service/GlobalApi';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Check, Sparkles, LayoutTemplate, ShieldCheck, Loader2, Camera } from 'lucide-react';

export default function TemplateSelectorModal({ open, onOpenChange }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewTemplateId, setPreviewTemplateId] = useState(resumeInfo?.templateId || 'modern-edge');
  const [saving, setSaving] = useState(false);

  const activeTemplate = TEMPLATES.find((t) => t.id === previewTemplateId) || TEMPLATES[0];

  const filteredTemplates =
    selectedCategory === 'All'
      ? TEMPLATES
      : selectedCategory === 'With Photo'
      ? TEMPLATES.filter((t) => t.supportsPhoto)
      : TEMPLATES.filter((t) => t.category === selectedCategory || t.tags.includes(selectedCategory));

  const handleApplyTemplate = () => {
    if (!resumeId) return;
    setSaving(true);

    const updatedResume = {
      ...resumeInfo,
      templateId: previewTemplateId,
    };

    setResumeInfo(updatedResume);

    GlobalApi.UpdateResumeDetail(resumeId, {
      data: {
        templateId: previewTemplateId,
      },
    })
      .then(() => {
        toast.success(`Applied "${activeTemplate.name}" template successfully! Zero content loss.`);
        if (onOpenChange) onOpenChange(false);
      })
      .catch((err) => {
        console.error('Failed to update template:', err);
        toast.error('Failed to update template.');
      })
      .finally(() => {
        setSaving(false);
      });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-slate-950">
        {/* Header */}
        <DialogHeader className="p-6 pb-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-primary" /> Select Resume Template
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                Switching designs will <strong className="text-emerald-600 dark:text-emerald-400">NEVER delete</strong> your resume content.
              </DialogDescription>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleApplyTemplate}
                disabled={saving || resumeInfo?.templateId === previewTemplateId}
                className="gap-1.5"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Check className="h-4 w-4" /> Apply Template
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-4 no-scrollbar">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </DialogHeader>

        {/* 2-Column Split Body */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left Column: Template Cards Grid (5 Cols) */}
          <div className="md:col-span-5 p-4 overflow-y-auto space-y-3 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            {filteredTemplates.map((tmpl) => {
              const isSelected = previewTemplateId === tmpl.id;
              const isCurrentApplied = resumeInfo?.templateId === tmpl.id;

              return (
                <div
                  key={tmpl.id}
                  onClick={() => setPreviewTemplateId(tmpl.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer bg-white dark:bg-slate-900 ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/20 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        {tmpl.name}
                        {isCurrentApplied && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                            Applied
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{tmpl.description}</p>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-400">
                      {tmpl.category}
                    </span>
                    {tmpl.supportsPhoto && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/30 font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Camera className="w-2.5 h-2.5" /> Photo
                      </span>
                    )}
                    {tmpl.isAtsFriendly && (
                      <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 font-semibold text-blue-600 dark:text-blue-400">
                        ATS-Friendly
                      </span>
                    )}
                    {tmpl.isTwoColumn && (
                      <span className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-900/30 font-semibold text-purple-600 dark:text-purple-400">
                        2-Column
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Live Interactive Preview (7 Cols) */}
          <div className="md:col-span-7 p-6 overflow-y-auto bg-slate-200/40 dark:bg-slate-950 flex flex-col items-center justify-start">
            <div className="w-full max-w-2xl mb-3 flex justify-between items-center text-xs text-slate-500">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Live Document Preview ({activeTemplate.name})
              </span>
              <span className="text-[11px]">Rendered with your current data</span>
            </div>

            <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-2 overflow-hidden">
              <TemplateRenderer templateId={previewTemplateId} resume={resumeInfo} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
