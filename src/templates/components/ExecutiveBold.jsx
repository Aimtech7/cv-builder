import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function ExecutiveBold({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#b45309';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Header */}
      <header className="border-b-2 pb-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ borderColor: accentColor }}>
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-wider text-slate-900 dark:text-slate-100">
            {norm.firstName} {norm.lastName}
          </h1>
          {norm.jobTitle && <p className="text-sm font-bold uppercase tracking-widest mt-1" style={{ color: accentColor }}>{norm.jobTitle}</p>}
          <div className="flex flex-wrap gap-4 text-xs font-sans text-slate-500 mt-3">
            {norm.email && <span>{norm.email}</span>}
            {norm.phone && <span>{norm.phone}</span>}
            {(norm.city || norm.country) && <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>}
            {norm.linkedin && <span>{norm.linkedin}</span>}
          </div>
        </div>
        {norm.userPhoto && (
          <img
            src={norm.userPhoto}
            alt={`${norm.firstName} ${norm.lastName}`}
            className="w-24 h-24 rounded-lg object-cover border-2 shadow-md shrink-0"
            style={{ borderColor: accentColor }}
          />
        )}
      </header>

      <main className="space-y-6">
        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 border-b pb-1">Executive Summary</h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
          </section>
        )}

        {/* Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 border-b pb-1">Leadership Experience</h2>
            <div className="space-y-5">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1">
                  <div className="flex justify-between font-bold text-sm">
                    <span>{exp.title} {exp.companyName && <span className="font-normal text-slate-600">| {exp.companyName}</span>}</span>
                    <span className="font-mono text-xs text-slate-500">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-700 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider border-b pb-1">Education</h2>
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="text-xs">
                  <p className="font-bold">{edu.degree} {edu.major && `in ${edu.major}`}</p>
                  <p className="text-slate-500">{edu.universityName}</p>
                </div>
              ))}
            </section>
          )}

          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider border-b pb-1">Core Expertise</h2>
              <div className="flex flex-wrap gap-1.5">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-xs font-semibold rounded">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
