import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function GraduateFresh({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#8b5cf6';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Header */}
      <header className="text-center pb-6 mb-6 border-b" style={{ borderColor: accentColor }}>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mb-1">
          {norm.firstName} {norm.lastName}
        </h1>
        {norm.jobTitle && <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: accentColor }}>{norm.jobTitle}</p>}
        <div className="flex justify-center flex-wrap gap-4 text-xs text-slate-500 mt-2">
          {norm.email && <span>{norm.email}</span>}
          {norm.phone && <span>{norm.phone}</span>}
          {(norm.city || norm.country) && <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>}
        </div>
      </header>

      {/* Main Content: Education & Academic Highlights FIRST */}
      <main className="space-y-6">
        {/* Education (Prominent for Graduates) */}
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2" style={{ borderColor: accentColor, color: accentColor }}>
              Education & Qualifications
            </h2>
            <div className="space-y-3">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="space-y-0.5">
                  <div className="flex justify-between font-bold text-sm">
                    <span>{edu.degree} {edu.major && `in ${edu.major}`}</span>
                    <span className="font-mono text-xs text-slate-500">{formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-600">{edu.universityName} {edu.grade && `(${edu.grade})`}</p>
                  {edu.description && <SafeHtml html={edu.description} className="text-xs text-slate-600" />}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Academic Projects */}
        {!hiddenSections.projects && hasSectionContent(norm, 'projects') && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2" style={{ borderColor: accentColor, color: accentColor }}>
              Key Academic & Personal Projects
            </h2>
            <div className="space-y-3">
              {norm.projects.map((p) => (
                <div key={p.id || p.title} className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>{p.title} {p.role && <span className="font-normal text-slate-500">({p.role})</span>}</span>
                    {p.startDate && <span className="font-mono text-slate-400">{formatResumeDate(p.startDate, p.endDate)}</span>}
                  </div>
                  {p.techStack && <p className="text-[11px] font-mono text-slate-500">Technologies: {p.techStack}</p>}
                  <SafeHtml html={p.description} className="text-slate-600" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
          <section className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2" style={{ borderColor: accentColor, color: accentColor }}>
              Technical & Soft Skills
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {norm.skills.map((s) => (
                <span key={s.id || s.name} className="px-2.5 py-1 bg-violet-50 dark:bg-slate-800 text-violet-700 dark:text-violet-300 rounded text-xs font-semibold">
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Work / Internship Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2" style={{ borderColor: accentColor, color: accentColor }}>
              Internship & Work Experience
            </h2>
            <div className="space-y-3">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1">
                  <div className="flex justify-between font-bold text-xs">
                    <span>{exp.title} — {exp.companyName}</span>
                    <span className="font-mono text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-600" />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
