import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';
import { Terminal } from 'lucide-react';

export default function MinimalMono({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'mono');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-12 bg-slate-950 text-emerald-400 ${fontClass} text-xs font-mono leading-relaxed`}>
      {/* Console Header */}
      <header className="border-b border-emerald-900/60 pb-6 mb-6">
        <div className="flex items-center gap-2 text-emerald-600 mb-2 text-[10px]">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>$ cat ./curriculum_vitae.json</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-emerald-300">
          {norm.firstName} {norm.lastName}
        </h1>
        {norm.jobTitle && <p className="text-emerald-500 font-semibold mt-1">[Role: {norm.jobTitle}]</p>}

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400 mt-3 text-[11px]">
          {norm.email && <span>email: &quot;{norm.email}&quot;</span>}
          {norm.phone && <span>phone: &quot;{norm.phone}&quot;</span>}
          {norm.github && <span>github: &quot;{norm.github}&quot;</span>}
        </div>
      </header>

      {/* Main Grid */}
      <main className="space-y-6">
        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-1">
            <h2 className="text-emerald-500 font-bold uppercase tracking-wider text-[11px]">
              {'// 01. SUMMARY'}
            </h2>
            <SafeHtml html={norm.summery} className="text-slate-300 pl-4 border-l border-emerald-950" />
          </section>
        )}

        {/* Work Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-3">
            <h2 className="text-emerald-500 font-bold uppercase tracking-wider text-[11px]">
              {'// 02. EXPERIENCE'}
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="pl-4 border-l border-emerald-900/40 space-y-1">
                  <div className="flex justify-between font-bold text-emerald-300">
                    <span>{exp.title} @ {exp.companyName}</span>
                    <span className="text-slate-500 text-[10px]">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-slate-300 text-xs" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills Stack */}
        {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
          <section className="space-y-2">
            <h2 className="text-emerald-500 font-bold uppercase tracking-wider text-[11px]">
              {'// 03. SKILLS_ARRAY'}
            </h2>
            <div className="flex flex-wrap gap-1.5 pl-4">
              {norm.skills.map((s) => (
                <span key={s.id || s.name} className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800/50 rounded text-[10px]">
                  &quot;{s.name}&quot;
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <section className="space-y-2">
            <h2 className="text-emerald-500 font-bold uppercase tracking-wider text-[11px]">
              {'// 04. EDUCATION'}
            </h2>
            <div className="space-y-2 pl-4">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="flex justify-between text-slate-300">
                  <span>{edu.degree} in {edu.major} — {edu.universityName}</span>
                  <span className="text-slate-500">{formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
