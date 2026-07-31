import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function CorporateNavy({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#1e3a8a';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-0 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Executive Navy Header */}
      <header className="p-8 text-white shadow-md" style={{ backgroundColor: accentColor }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-wider">
              {norm.firstName} {norm.lastName}
            </h1>
            {norm.jobTitle && (
              <p className="text-sm font-bold uppercase tracking-widest text-white/90 mt-1">
                {norm.jobTitle}
              </p>
            )}
          </div>

          <div className="text-xs space-y-1 font-medium text-white/90">
            {norm.email && <div>{norm.email}</div>}
            {norm.phone && <div>{norm.phone}</div>}
            {(norm.city || norm.country) && (
              <div>{[norm.city, norm.country].filter(Boolean).join(', ')}</div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="p-8 space-y-6">
        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b pb-1">
              Executive Profile
            </h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
          </section>
        )}

        {/* Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b pb-1">
              Leadership & Experience
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1">
                  <div className="flex justify-between font-bold text-xs sm:text-sm">
                    <span>{exp.title} <span className="text-slate-500 font-normal">| {exp.companyName}</span></span>
                    <span className="font-mono text-xs text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b pb-1">
                Education
              </h2>
              <div className="space-y-2 text-xs">
                {norm.education.map((edu) => (
                  <div key={edu.id || edu.degree}>
                    <p className="font-bold">{edu.degree} in {edu.major}</p>
                    <p className="text-slate-500">{edu.universityName}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b pb-1">
                Core Competencies
              </h2>
              <div className="flex flex-wrap gap-1">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs font-semibold">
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
