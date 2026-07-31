import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Code, FolderGit2, User } from 'lucide-react';

export default function CorporateHeadshot({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#1e3a8a';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass} p-6 sm:p-10 space-y-6`}>
      {/* Corporate Navy Top Banner with Headshot */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg border-t-4 flex flex-col sm:flex-row items-center justify-between gap-6" style={{ borderTopColor: accentColor }}>
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          {/* Headshot Box */}
          <div className="w-24 h-24 rounded-xl border-2 border-white/20 overflow-hidden bg-slate-800 shrink-0 shadow-md flex items-center justify-center">
            {userPhoto ? (
              <img
                src={userPhoto}
                alt={`${norm.firstName} ${norm.lastName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-slate-400" />
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {norm.firstName} {norm.lastName}
            </h1>
            {norm.jobTitle && (
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {norm.jobTitle}
              </p>
            )}
            {(norm.city || norm.country) && (
              <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="w-3 h-3 text-slate-400" /> {[norm.city, norm.country].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Contact Info Box */}
        <div className="space-y-1.5 text-xs text-slate-300 bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/60 shrink-0 min-w-[200px]">
          {norm.email && (
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400" /> <span className="truncate">{norm.email}</span>
            </div>
          )}
          {norm.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" /> <span>{norm.phone}</span>
            </div>
          )}
          {norm.linkedin && (
            <div className="flex items-center gap-2 truncate">
              <Linkedin className="w-3.5 h-3.5 text-slate-400" /> <span className="truncate">{norm.linkedin}</span>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <section className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Executive Profile
          </h2>
          <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
        </section>
      )}

      {/* Corporate Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Experience Column - 8 cols */}
        <div className="md:col-span-8 space-y-6">
          {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" style={{ color: accentColor }} /> Career History
              </h2>
              <div className="space-y-4">
                {norm.experience.map((exp) => (
                  <div key={exp.id || exp.title} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex justify-between items-start flex-wrap gap-1">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {exp.title}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {exp.companyName} {[exp.city, exp.state].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                        {formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}
                      </span>
                    </div>
                    <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.projects && hasSectionContent(norm, 'projects') && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5" style={{ color: accentColor }} /> Strategic Initiatives
              </h2>
              <div className="space-y-3">
                {norm.projects.map((proj) => (
                  <div key={proj.id || proj.title} className="space-y-1 text-xs">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100">{proj.title}</h3>
                    <SafeHtml html={proj.description} className="text-slate-600 dark:text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar - 4 cols */}
        <div className="md:col-span-4 space-y-6">
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5" style={{ color: accentColor }} /> Key Competencies
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {norm.skills.map((s) => (
                  <span key={s.id || s.name} className="px-2 py-1 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded text-[11px] font-medium border border-slate-200 dark:border-slate-800">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" style={{ color: accentColor }} /> Education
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
        </div>
      </div>
    </div>
  );
}
