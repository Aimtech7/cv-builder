import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Code, FolderGit2, User, CheckCircle2 } from 'lucide-react';

export default function ModernBadgePhoto({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#2563eb';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass} p-6 sm:p-10 space-y-6`}>
      {/* Top Badge Card Header */}
      <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          {/* Avatar headshot */}
          <div className="relative shrink-0">
            <div
              className="w-24 h-24 rounded-full border-2 p-1 bg-white dark:bg-slate-900 shadow-md overflow-hidden"
              style={{ borderColor: accentColor }}
            >
              {userPhoto ? (
                <img
                  src={userPhoto}
                  alt={`${norm.firstName} ${norm.lastName}`}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-full">
                  <User className="w-10 h-10 text-slate-400" />
                </div>
              )}
            </div>
            <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" title="Available" />
          </div>

          <div className="space-y-1.5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {norm.firstName} {norm.lastName}
              </h1>
              {norm.jobTitle && (
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                  {norm.jobTitle}
                </p>
              )}
            </div>

            {/* Quick Badges */}
            <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
              {norm.email && (
                <span className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-800">
                  <Mail className="w-3 h-3 text-slate-400" /> {norm.email}
                </span>
              )}
              {norm.phone && (
                <span className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-800">
                  <Phone className="w-3 h-3 text-slate-400" /> {norm.phone}
                </span>
              )}
              {(norm.city || norm.country) && (
                <span className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-800">
                  <MapPin className="w-3 h-3 text-slate-400" /> {[norm.city, norm.country].filter(Boolean).join(', ')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* External Social Links */}
        <div className="flex sm:flex-col gap-2 shrink-0 text-xs">
          {norm.linkedin && (
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
              <Linkedin className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span className="truncate max-w-[140px]">{norm.linkedin.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
          {norm.github && (
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
              <Github className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span className="truncate max-w-[140px]">{norm.github.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
          {norm.portfolio && (
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
              <Globe className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span className="truncate max-w-[140px]">{norm.portfolio.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <section className="space-y-1.5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            About Me
          </h2>
          <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
        </section>
      )}

      {/* Main Grid: Work Experience & Right Sidebar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Work Experience - 8 cols */}
        <div className="md:col-span-8 space-y-6">
          {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" style={{ color: accentColor }} /> Professional Experience
              </h2>
              <div className="space-y-4">
                {norm.experience.map((exp) => (
                  <div key={exp.id || exp.title} className="p-3.5 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex justify-between items-start flex-wrap gap-1">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {exp.title}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {exp.companyName} {[exp.city, exp.state].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-medium text-slate-500 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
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
                <FolderGit2 className="w-3.5 h-3.5" style={{ color: accentColor }} /> Key Projects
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
                    {proj.techStack && (
                      <p className="text-[11px] font-mono text-slate-500">Tech Stack: {proj.techStack}</p>
                    )}
                    <SafeHtml html={proj.description} className="text-slate-600 dark:text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar - 4 cols */}
        <div className="md:col-span-4 space-y-6">
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5" style={{ color: accentColor }} /> Skills & Strengths
              </h2>
              <div className="space-y-1.5">
                {norm.skills.map((skill) => (
                  <div key={skill.id || skill.name} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {skill.name}
                    </span>
                    <span className="text-[10px] text-slate-400">{skill.level || 'Experienced'}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" style={{ color: accentColor }} /> Education
              </h2>
              <div className="space-y-3 text-xs">
                {norm.education.map((edu) => (
                  <div key={edu.id || edu.degree} className="space-y-0.5">
                    <p className="font-bold text-slate-900 dark:text-slate-100">{edu.degree}</p>
                    <p className="text-slate-500 text-[11px]">{edu.universityName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}
                    </p>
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
