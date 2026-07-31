import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function ProfessionalCompact({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#0369a1';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-6 sm:p-8 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs space-y-3.5 ${fontClass}`}>
      {/* Header */}
      <header className="flex justify-between items-center border-b pb-3" style={{ borderColor: accentColor }}>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-slate-100">
            {norm.firstName} {norm.lastName}
          </h1>
          {norm.jobTitle && <p className="font-semibold text-xs" style={{ color: accentColor }}>{norm.jobTitle}</p>}
        </div>
        <div className="text-right text-[11px] text-slate-500 font-mono space-y-0.5">
          {norm.email && <div>{norm.email}</div>}
          {norm.phone && <div>{norm.phone}</div>}
          {(norm.city || norm.country) && <div>{[norm.city, norm.country].filter(Boolean).join(', ')}</div>}
        </div>
      </header>

      {/* Summary */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <div>
          <h2 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 mb-1">Summary</h2>
          <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-[11px] leading-snug" />
        </div>
      )}

      {/* Experience */}
      {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
        <div>
          <h2 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 mb-1 border-b pb-0.5">Experience</h2>
          <div className="space-y-2 mt-1">
            {norm.experience.map((exp) => (
              <div key={exp.id || exp.title} className="space-y-0.5">
                <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200 text-xs">
                  <span>{exp.title} {exp.companyName && <span className="font-semibold text-slate-500">({exp.companyName})</span>}</span>
                  <span className="font-mono text-[10px] text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                </div>
                <SafeHtml html={exp.workSummery} className="text-slate-600 dark:text-slate-300 text-[11px]" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid for Education & Skills */}
      <div className="grid grid-cols-2 gap-4">
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <div>
            <h2 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 mb-1 border-b pb-0.5">Education</h2>
            <div className="space-y-1 mt-1">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="text-[11px]">
                  <p className="font-bold">{edu.degree} {edu.major && `in ${edu.major}`}</p>
                  <p className="text-slate-500">{edu.universityName}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
          <div>
            <h2 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 mb-1 border-b pb-0.5">Skills</h2>
            <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">
              {norm.skills.map((s) => s.name).join(' • ')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
