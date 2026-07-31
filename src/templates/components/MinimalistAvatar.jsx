import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Code, FolderGit2, User } from 'lucide-react';

export default function MinimalistAvatar({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#111827';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass} p-8 sm:p-12 max-w-4xl mx-auto space-y-8`}>
      {/* Centered Avatar & Title */}
      <div className="text-center space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="relative inline-block mx-auto">
          <div className="w-24 h-24 rounded-full border border-slate-200 dark:border-slate-800 p-1 bg-slate-50 dark:bg-slate-950 shadow-xs overflow-hidden mx-auto">
            {userPhoto ? (
              <img
                src={userPhoto}
                alt={`${norm.firstName} ${norm.lastName}`}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <User className="w-10 h-10 text-slate-400" />
              </div>
            )}
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-serif font-black tracking-tight text-slate-900 dark:text-slate-100">
            {norm.firstName} {norm.lastName}
          </h1>
          {norm.jobTitle && (
            <p className="text-xs font-sans font-bold uppercase tracking-widest text-slate-500 mt-1">
              {norm.jobTitle}
            </p>
          )}
        </div>

        {/* Minimal Dot-Separated Contact Info */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500 font-sans">
          {norm.email && <span>{norm.email}</span>}
          {norm.email && norm.phone && <span>•</span>}
          {norm.phone && <span>{norm.phone}</span>}
          {(norm.email || norm.phone) && (norm.city || norm.country) && <span>•</span>}
          {(norm.city || norm.country) && <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>}
          {norm.linkedin && <span>•</span>}
          {norm.linkedin && <span className="underline">{norm.linkedin}</span>}
          {norm.portfolio && <span>•</span>}
          {norm.portfolio && <span className="underline">{norm.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <section className="space-y-2">
          <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Summary
          </h2>
          <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
        </section>
      )}

      {/* Experience */}
      {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
        <section className="space-y-4">
          <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Experience
          </h2>
          <div className="space-y-4">
            {norm.experience.map((exp) => (
              <div key={exp.id || exp.title} className="space-y-1">
                <div className="flex justify-between items-baseline flex-wrap gap-1">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {exp.title} <span className="font-normal text-slate-500">— {exp.companyName}</span>
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}
                  </span>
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
          <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Selected Projects
          </h2>
          <div className="space-y-3">
            {norm.projects.map((proj) => (
              <div key={proj.id || proj.title} className="space-y-1 text-xs">
                <div className="flex justify-between items-baseline">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">{proj.title}</h3>
                  {proj.startDate && (
                    <span className="text-[10px] font-mono text-slate-400">
                      {formatResumeDate(proj.startDate, proj.endDate)}
                    </span>
                  )}
                </div>
                <SafeHtml html={proj.description} className="text-slate-600 dark:text-slate-300" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <section className="space-y-2">
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
              Education
            </h2>
            <div className="space-y-2 text-xs">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree}>
                  <p className="font-bold text-slate-900 dark:text-slate-100">{edu.degree}</p>
                  <p className="text-slate-500 text-[11px]">{edu.universityName}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
          <section className="space-y-2">
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
              Skills & Expertise
            </h2>
            <div className="flex flex-wrap gap-1.5 text-xs text-slate-700 dark:text-slate-300">
              {norm.skills.map((s) => s.name).join(' • ')}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
