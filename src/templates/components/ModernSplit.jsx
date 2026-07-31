import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin } from 'lucide-react';

export default function ModernSplit({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#2563eb';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-0 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Top Split Header */}
      <header className="p-8 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm" style={{ backgroundColor: accentColor }}>
        <div>
          <h1 className="text-3xl font-extrabold uppercase tracking-tight">
            {norm.firstName} {norm.lastName}
          </h1>
          {norm.jobTitle && <p className="text-sm font-bold uppercase tracking-wider text-white/90 mt-1">{norm.jobTitle}</p>}
        </div>

        <div className="text-xs space-y-1 font-medium text-white/90">
          {norm.email && <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {norm.email}</div>}
          {norm.phone && <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {norm.phone}</div>}
          {(norm.city || norm.country) && <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {[norm.city, norm.country].filter(Boolean).join(', ')}</div>}
          {norm.linkedin && <div className="flex items-center gap-1.5"><Linkedin className="w-3.5 h-3.5" /> {norm.linkedin}</div>}
        </div>
      </header>

      <main className="p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left main content (7 Cols) */}
        <div className="md:col-span-7 space-y-6">
          {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
                Profile
              </h2>
              <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
            </section>
          )}

          {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
                Experience
              </h2>
              <div className="space-y-4">
                {norm.experience.map((exp) => (
                  <div key={exp.id || exp.title} className="space-y-1">
                    <div className="flex justify-between font-bold text-xs">
                      <span>{exp.title} — {exp.companyName}</span>
                      <span className="font-mono text-slate-400 text-[10px]">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                    </div>
                    <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Column (5 Cols) */}
        <div className="md:col-span-5 space-y-6">
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
                Skills
              </h2>
              <div className="flex flex-wrap gap-1">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2.5 py-1 bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 rounded text-xs font-semibold">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">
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
        </div>
      </main>
    </div>
  );
}
