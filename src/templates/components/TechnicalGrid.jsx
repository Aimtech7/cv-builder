import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function TechnicalGrid({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'mono');
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 bg-slate-900 text-slate-100 ${fontClass} text-xs space-y-6`}>
      {/* Grid Top Bar */}
      <header className="grid grid-cols-1 md:grid-cols-12 gap-4 border-b border-slate-800 pb-4">
        <div className="md:col-span-8 space-y-1">
          <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest">[SYSTEM_ARCHITECT]</span>
          <h1 className="text-2xl font-black text-white">{norm.firstName} {norm.lastName}</h1>
          <p className="text-slate-400 font-semibold">{norm.jobTitle}</p>
        </div>
        <div className="md:col-span-4 text-right space-y-0.5 text-slate-400 font-mono text-[11px]">
          {norm.email && <div>{norm.email}</div>}
          {norm.phone && <div>{norm.phone}</div>}
          {norm.github && <div className="text-teal-400">{norm.github}</div>}
        </div>
      </header>

      {/* Grid 2 Column */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column (8 cols) */}
        <div className="md:col-span-8 space-y-5">
          {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
            <div className="space-y-1">
              <h2 className="text-[11px] font-bold text-teal-400 uppercase">{'// SUMMARY'}</h2>
              <SafeHtml html={norm.summery} className="text-slate-300 text-xs" />
            </div>
          )}

          {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
            <div className="space-y-3">
              <h2 className="text-[11px] font-bold text-teal-400 uppercase">{'// WORK_HISTORY'}</h2>
              <div className="space-y-3">
                {norm.experience.map((exp) => (
                  <div key={exp.id || exp.title} className="p-3 bg-slate-800/60 rounded border border-slate-800 space-y-1">
                    <div className="flex justify-between font-bold text-white">
                      <span>{exp.title} <span className="text-slate-400">@ {exp.companyName}</span></span>
                      <span className="text-teal-400 font-mono text-[10px]">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                    </div>
                    <SafeHtml html={exp.workSummery} className="text-slate-300 text-xs" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 cols) */}
        <div className="md:col-span-4 space-y-5">
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-teal-400 uppercase">{'// SKILLS'}</h2>
              <div className="flex flex-wrap gap-1">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2 py-0.5 bg-slate-800 text-teal-300 rounded text-[10px] font-mono">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-teal-400 uppercase">{'// EDUCATION'}</h2>
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="text-xs text-slate-300">
                  <p className="font-bold text-white">{edu.degree}</p>
                  <p className="text-slate-400">{edu.universityName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
