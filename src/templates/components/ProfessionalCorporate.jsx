import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function ProfessionalCorporate({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#0f172a';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Header */}
      <header className="border-b-2 pb-6 mb-6" style={{ borderColor: accentColor }}>
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 uppercase">
              {norm.firstName} {norm.lastName}
            </h1>
            {norm.jobTitle && (
              <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mt-1">
                {norm.jobTitle}
              </p>
            )}
          </div>

          <div className="text-xs space-y-1 font-medium text-slate-600 dark:text-slate-400">
            {norm.email && <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {norm.email}</div>}
            {norm.phone && <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {norm.phone}</div>}
            {(norm.city || norm.country) && <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {[norm.city, norm.country].filter(Boolean).join(', ')}</div>}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="space-y-6">
        {/* Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Executive Summary
            </h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
          </section>
        )}

        {/* Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
              Professional Experience
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between font-bold text-xs sm:text-sm">
                    <span>{exp.title} <span className="font-normal text-slate-500">— {exp.companyName}</span></span>
                    <span className="font-mono text-xs text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
                Education
              </h2>
              <div className="space-y-2 text-xs">
                {norm.education.map((edu) => (
                  <div key={edu.id || edu.degree} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <p className="font-bold">{edu.degree} in {edu.major}</p>
                    <p className="text-slate-500">{edu.universityName}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
                Key Competencies
              </h2>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium">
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
