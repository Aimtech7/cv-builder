import React, { useContext } from 'react';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import TemplateRenderer from '@/templates/TemplateRenderer';
import { TEMPLATES } from '@/templates/registry';
import GlobalApi from '../../../../service/GlobalApi';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { LayoutTemplate } from 'lucide-react';

function ResumePreview() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();

  const currentTemplateId = resumeInfo?.templateId || 'modern-edge';

  const handleQuickSwitch = (templateId) => {
    if (currentTemplateId === templateId) return;
    const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);

    const newResume = { ...resumeInfo, templateId };
    setResumeInfo(newResume);

    if (resumeId) {
      GlobalApi.UpdateResumeDetail(resumeId, { data: { templateId } })
        .then(() => {
          toast.success(`Layout changed to ${selectedTemplate?.name || 'template'}`);
        })
        .catch(() => {
          toast.error('Failed to change template layout.');
        });
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-3">
      {/* Quick Preset Template Switcher Bar */}
      <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs bg-white/60 dark:bg-slate-900/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 no-print print:hidden">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 flex items-center gap-1 pr-1">
          <LayoutTemplate className="w-3.5 h-3.5 text-primary" /> Preset:
        </span>
        {TEMPLATES.map((tmpl) => (
          <button
            key={tmpl.id}
            type="button"
            onClick={() => handleQuickSwitch(tmpl.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
              currentTemplateId === tmpl.id
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {tmpl.name}
          </button>
        ))}
      </div>

      <TemplateRenderer resume={resumeInfo} />
    </div>
  );
}

export default ResumePreview;
