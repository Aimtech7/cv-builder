import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function MinimalTypography({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#111827';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-14 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass} leading-relaxed`}>
      {/* Header */}
      <header className="border-b pb-6 mb-8 text-center" style={{ borderColor: accentColor }}>
        <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-slate-900 dark:text-slate-100 uppercase">
          {norm.firstName} <span className="font-bold">{norm.lastName}</span>
        </h1>
        {norm.jobTitle && <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mt-1">{norm.jobTitle}</p>}

        <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 font-sans mt-3">
          {norm.email && <span>{norm.email}</span>}
          {norm.phone && <span>{norm.phone}</span>}
          {(norm.city || norm.country) && <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>}
        </div>
      </header>

      {/* Main Content */}
      <main className="space-y-6">
        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-2 max-w-2xl mx-auto text-center">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 font-sans">Biography</h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm" />
          </section>
        )}

        {/* Work Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1 font-sans" style={{ borderColor: accentColor }}>
              Experience
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1">
                  <div className="flex justify-between items-baseline font-bold text-xs sm:text-sm">
                    <span>{exp.title} <span className="font-normal text-slate-500">— {exp.companyName}</span></span>
                    <span className="font-mono text-xs text-slate-400 font-normal">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1 font-sans" style={{ borderColor: accentColor }}>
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
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1 font-sans" style={{ borderColor: accentColor }}>
                Expertise
              </h2>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs font-medium">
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
