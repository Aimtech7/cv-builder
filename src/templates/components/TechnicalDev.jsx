import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';
import { Terminal, Github, Globe, Mail } from 'lucide-react';

export default function TechnicalDev({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#0284c7';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'mono');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Dev Header */}
      <header className="border-b-2 pb-4 mb-6" style={{ borderColor: accentColor }}>
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-mono mb-1">
              <Terminal className="w-4 h-4 text-sky-500" /> ~/developer/profile
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {norm.firstName} {norm.lastName}
            </h1>
            {norm.jobTitle && <p className="text-xs font-bold text-sky-600 dark:text-sky-400 mt-0.5">{norm.jobTitle}</p>}
          </div>

          <div className="text-xs text-slate-500 font-mono space-y-1">
            {norm.email && <div className="flex items-center gap-1"><Mail className="w-3 h-3" /> {norm.email}</div>}
            {norm.github && <div className="flex items-center gap-1"><Github className="w-3 h-3" /> {norm.github}</div>}
            {norm.portfolio && <div className="flex items-center gap-1"><Globe className="w-3 h-3" /> {norm.portfolio}</div>}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="space-y-6">
        {/* Skills Tech Stack */}
        {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
          <section className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              {'// TECHNICAL_STACK'}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {norm.skills.map((s) => (
                <span key={s.id || s.name} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold border border-slate-200 dark:border-slate-700">
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              {'// OVERVIEW'}
            </h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed" />
          </section>
        )}

        {/* Work Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              {'// EXPERIENCE'}
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1 border-l-2 border-sky-500/40 pl-3">
                  <div className="flex justify-between font-bold text-xs">
                    <span>{exp.title} <span className="text-slate-500">@ {exp.companyName}</span></span>
                    <span className="text-[11px] font-mono text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {!hiddenSections.projects && hasSectionContent(norm, 'projects') && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              {'// FEATURED_PROJECTS'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {norm.projects.map((p) => (
                <div key={p.id || p.title} className="p-3 rounded border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{p.title}</span>
                    {p.startDate && <span className="text-[10px] text-slate-400">{formatResumeDate(p.startDate, p.endDate)}</span>}
                  </div>
                  {p.techStack && <p className="text-[10px] text-sky-600 dark:text-sky-400 font-mono">Stack: {p.techStack}</p>}
                  <SafeHtml html={p.description} className="text-slate-600 dark:text-slate-400 text-[11px]" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <section className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              {'// EDUCATION'}
            </h2>
            <div className="space-y-1">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="flex justify-between text-xs">
                  <span><strong>{edu.degree}</strong> in {edu.major} — {edu.universityName}</span>
                  <span className="text-slate-400">{formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
