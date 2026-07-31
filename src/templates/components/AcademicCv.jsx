import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import { formatResumeDate, SafeHtml, hasSectionContent, getFontFamilyClass } from '../utils/TemplateHelpers';

export default function AcademicCv({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#15803d';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`p-8 sm:p-14 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Header */}
      <header className="border-b-2 pb-6 mb-6 text-center" style={{ borderColor: accentColor }}>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 uppercase">
          {norm.firstName} {norm.lastName}
        </h1>
        {norm.jobTitle && <p className="text-sm italic text-slate-600 dark:text-slate-400 mt-1">{norm.jobTitle}</p>}
        <div className="flex justify-center flex-wrap gap-x-4 text-xs font-sans text-slate-500 mt-2">
          {norm.email && <span>{norm.email}</span>}
          {norm.phone && <span>{norm.phone}</span>}
          {(norm.city || norm.country) && <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>}
        </div>
      </header>

      <main className="space-y-6">
        {/* Education (Primary for Academic CV) */}
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-slate-100 border-b pb-1" style={{ borderColor: accentColor }}>
              Education
            </h2>
            <div className="space-y-3">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="space-y-0.5 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{edu.degree} in {edu.major}</span>
                    <span className="font-mono text-slate-500">{formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}</span>
                  </div>
                  <p className="italic text-slate-600">{edu.universityName} {edu.grade && `— ${edu.grade}`}</p>
                  {edu.description && <SafeHtml html={edu.description} className="text-slate-600 mt-1" />}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Publications */}
        {!hiddenSections.publications && hasSectionContent(norm, 'publications') && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-widest border-b pb-1" style={{ borderColor: accentColor }}>
              Publications & Research Papers
            </h2>
            <div className="space-y-3 text-xs">
              {norm.publications.map((pub) => (
                <div key={pub.id || pub.title} className="space-y-0.5">
                  <div className="flex justify-between font-bold">
                    <span>&quot;{pub.title}&quot;</span>
                    <span className="font-mono text-slate-400">{pub.publicationDate}</span>
                  </div>
                  {pub.publisher && <p className="italic text-slate-600">{pub.publisher}</p>}
                  {pub.description && <SafeHtml html={pub.description} className="text-slate-600" />}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience / Academic Appointments */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-widest border-b pb-1" style={{ borderColor: accentColor }}>
              Academic Appointments & Teaching
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{exp.title} — {exp.companyName}</span>
                    <span className="font-mono text-slate-400">{formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  <SafeHtml html={exp.workSummery} className="text-slate-600" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Honors & Grants */}
        {!hiddenSections.awards && hasSectionContent(norm, 'awards') && (
          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-widest border-b pb-1" style={{ borderColor: accentColor }}>
              Grants, Fellowships & Honors
            </h2>
            <div className="space-y-2 text-xs">
              {norm.awards.map((a) => (
                <div key={a.id || a.title} className="flex justify-between">
                  <span><strong>{a.title}</strong> {a.issuer && `— ${a.issuer}`}</span>
                  <span className="font-mono text-slate-400">{a.date}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
