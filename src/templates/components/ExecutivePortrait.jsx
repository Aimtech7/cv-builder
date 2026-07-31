import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Code, FolderGit2, User } from 'lucide-react';

export default function ExecutivePortrait({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#0284c7';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass} p-6 sm:p-10 space-y-8`}>
      {/* Executive Header Banner with Portrait */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-6 border border-slate-800">
        {/* Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: accentColor }} />

        {/* Headshot Portrait Frame */}
        <div className="relative shrink-0">
          <div
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl border-4 border-white/20 shadow-xl overflow-hidden bg-slate-800 flex items-center justify-center object-cover"
            style={{ borderColor: `${accentColor}80` }}
          >
            {userPhoto ? (
              <img
                src={userPhoto}
                alt={`${norm.firstName} ${norm.lastName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 text-slate-400" />
            )}
          </div>
          <div
            className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white uppercase tracking-wider shadow-sm"
            style={{ backgroundColor: accentColor }}
          >
            Executive
          </div>
        </div>

        {/* Name & Contact Header */}
        <div className="flex-1 text-center md:text-left space-y-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {norm.firstName} {norm.lastName}
            </h1>
            {norm.jobTitle && (
              <p className="text-sm font-semibold tracking-wide uppercase mt-1" style={{ color: accentColor }}>
                {norm.jobTitle}
              </p>
            )}
          </div>

          {/* Contact Pills */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1 text-xs text-slate-300">
            {norm.email && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full">
                <Mail className="w-3 h-3 text-slate-300" />
                <span>{norm.email}</span>
              </div>
            )}
            {norm.phone && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full">
                <Phone className="w-3 h-3 text-slate-300" />
                <span>{norm.phone}</span>
              </div>
            )}
            {(norm.city || norm.country) && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full">
                <MapPin className="w-3 h-3 text-slate-300" />
                <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>
              </div>
            )}
            {norm.linkedin && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full">
                <Linkedin className="w-3 h-3 text-slate-300" />
                <span>{norm.linkedin}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <section className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1.5 border-b border-slate-200 dark:border-slate-800">
            Executive Summary
          </h2>
          <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
        </section>
      )}

      {/* Main Grid: Experience (Left - 8 Cols) & Skills/Edu (Right - 4 Cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Main Column */}
        <div className="md:col-span-8 space-y-6">
          {/* Work Experience */}
          {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" style={{ color: accentColor }} /> Leadership & Work Experience
              </h2>
              <div className="space-y-4">
                {norm.experience.map((exp) => (
                  <div key={exp.id || exp.title} className="space-y-1">
                    <div className="flex justify-between items-start flex-wrap gap-1">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {exp.title}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {exp.companyName} {[exp.city, exp.state].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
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
                <FolderGit2 className="w-3.5 h-3.5" style={{ color: accentColor }} /> Key Strategic Projects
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
                      <p className="text-[11px] font-mono text-slate-500">Tech / Focus: {proj.techStack}</p>
                    )}
                    <SafeHtml html={proj.description} className="text-slate-600 dark:text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="md:col-span-4 space-y-6">
          {/* Core Competencies / Skills */}
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5" style={{ color: accentColor }} /> Core Competencies
              </h2>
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
            </section>
          )}

          {/* Education */}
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
