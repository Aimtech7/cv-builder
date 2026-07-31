import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function CreativeAccent({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#ea580c';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'modern');
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Header Banner */}
      <header className="p-6 rounded-2xl text-white mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-lg" style={{ backgroundColor: accentColor }}>
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight">
            {norm.firstName} {norm.lastName}
          </h1>
          {norm.jobTitle && <p className="text-xs font-bold uppercase tracking-widest text-white/90 mt-1">{norm.jobTitle}</p>}
        </div>

        <div className="text-xs font-medium space-y-1 text-white/90">
          {norm.email && <div>{norm.email}</div>}
          {norm.phone && <div>{norm.phone}</div>}
          {(norm.city || norm.country) && <div>{[norm.city, norm.country].filter(Boolean).join(', ')}</div>}
        </div>
      </header>

      <main className="space-y-6">
        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white uppercase tracking-wider" style={{ backgroundColor: accentColor }}>
              About
            </span>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
          </section>
        )}

        {/* Experience Timeline */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white uppercase tracking-wider" style={{ backgroundColor: accentColor }}>
              Experience
            </span>
            <div className="relative pl-6 space-y-4 border-l-2" style={{ borderColor: accentColor }}>
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="relative space-y-1">
                  <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900" style={{ backgroundColor: accentColor }} />
                  <div className="flex justify-between font-bold text-xs sm:text-sm">
                    <span>{exp.title} <span className="text-slate-500">— {exp.companyName}</span></span>
                    <span className="font-mono text-xs text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills & Education Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white uppercase tracking-wider" style={{ backgroundColor: accentColor }}>
                Skills
              </span>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-3 py-1 bg-orange-50 dark:bg-slate-800 text-orange-700 dark:text-orange-300 rounded-full text-xs font-semibold">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white uppercase tracking-wider" style={{ backgroundColor: accentColor }}>
                Education
              </span>
              <div className="space-y-2 pt-2 text-xs">
                {norm.education.map((edu) => (
                  <div key={edu.id || edu.degree}>
                    <p className="font-bold">{edu.degree} in {edu.major}</p>
                    <p className="text-slate-500">{edu.universityName}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
