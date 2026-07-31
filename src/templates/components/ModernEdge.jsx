import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Code, FolderGit2 } from 'lucide-react';

export default function ModernEdge({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#4f46e5';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'sans');

  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`grid grid-cols-1 md:grid-cols-12 min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Sidebar (Left Column - 4 Cols) */}
      <aside className="md:col-span-4 p-6 sm:p-8 bg-slate-100 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 space-y-6">
        {/* Name & Photo Header */}
        <div className="space-y-3">
          {norm.userPhoto && (
            <img
              src={norm.userPhoto}
              alt={`${norm.firstName} ${norm.lastName}`}
              className="w-24 h-24 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-md mb-2"
            />
          )}

          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
              {norm.firstName} <span style={{ color: accentColor }}>{norm.lastName}</span>
            </h1>
            {norm.jobTitle && (
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">
                {norm.jobTitle}
              </p>
            )}
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">
            Contact
          </h3>
          {norm.email && (
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{norm.email}</span>
            </div>
          )}
          {norm.phone && (
            <div className="flex items-center gap-2 truncate">
              <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span>{norm.phone}</span>
            </div>
          )}
          {(norm.city || norm.country) && (
            <div className="flex items-center gap-2 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>
            </div>
          )}
          {norm.linkedin && (
            <div className="flex items-center gap-2 truncate">
              <Linkedin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{norm.linkedin}</span>
            </div>
          )}
          {norm.github && (
            <div className="flex items-center gap-2 truncate">
              <Github className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{norm.github}</span>
            </div>
          )}
          {norm.portfolio && (
            <div className="flex items-center gap-2 truncate">
              <Globe className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{norm.portfolio}</span>
            </div>
          )}
        </div>

        {/* Skills in Sidebar */}
        {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-slate-400" /> Skills & Tools
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {norm.skills.map((skill) => (
                <span
                  key={skill.id || skill.name}
                  className="px-2.5 py-1 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-md text-[11px] font-medium border border-slate-200 dark:border-slate-800 shadow-2xs"
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Education in Sidebar */}
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-slate-400" /> Education
            </h3>
            <div className="space-y-3">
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
          </div>
        )}
      </aside>

      {/* Main Content Area (Right Column - 8 Cols) */}
      <main className="md:col-span-8 p-6 sm:p-8 space-y-6">
        {/* Professional Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
              Professional Summary
            </h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
          </section>
        )}

        {/* Work Experience */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> Work Experience
            </h2>
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1.5">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {exp.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500">
                        {exp.companyName} {[exp.city, exp.state].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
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
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
              <FolderGit2 className="w-3.5 h-3.5" /> Key Projects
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
                    <p className="text-[11px] font-mono text-slate-500">Stack: {proj.techStack}</p>
                  )}
                  <SafeHtml html={proj.description} className="text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
