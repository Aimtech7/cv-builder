import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Sparkles, FolderGit2, User } from 'lucide-react';

export default function CreativePortfolioPhoto({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#ea580c';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'modern');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`grid grid-cols-1 md:grid-cols-12 min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Sidebar - Left 4 cols */}
      <aside className="md:col-span-4 p-6 sm:p-8 bg-slate-900 text-slate-100 flex flex-col justify-between space-y-6">
        <div className="space-y-6">
          {/* Creative Square Photo Frame */}
          <div className="text-center space-y-3">
            <div className="relative inline-block mx-auto">
              <div
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-2 p-1 bg-slate-800 shadow-xl overflow-hidden"
                style={{ borderColor: accentColor }}
              >
                {userPhoto ? (
                  <img
                    src={userPhoto}
                    alt={`${norm.firstName} ${norm.lastName}`}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-800 rounded-xl">
                    <User className="w-12 h-12 text-slate-500" />
                  </div>
                )}
              </div>
              <div
                className="absolute -bottom-2 -right-1 p-1.5 rounded-lg text-white shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {norm.firstName} <span style={{ color: accentColor }}>{norm.lastName}</span>
              </h1>
              {norm.jobTitle && (
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">
                  {norm.jobTitle}
                </p>
              )}
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Contact</h3>
            {norm.email && (
              <div className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <span className="truncate">{norm.email}</span>
              </div>
            )}
            {norm.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <span>{norm.phone}</span>
              </div>
            )}
            {(norm.city || norm.country) && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>
              </div>
            )}
            {norm.portfolio && (
              <div className="flex items-center gap-2 truncate">
                <Globe className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <span className="truncate">{norm.portfolio}</span>
              </div>
            )}
            {norm.linkedin && (
              <div className="flex items-center gap-2 truncate">
                <Linkedin className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <span className="truncate">{norm.linkedin}</span>
              </div>
            )}
            {norm.github && (
              <div className="flex items-center gap-2 truncate">
                <Github className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <span className="truncate">{norm.github}</span>
              </div>
            )}
          </div>

          {/* Skills Badges */}
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <div className="space-y-3 border-t border-slate-800 pt-4">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Skills & Mastery</h3>
              <div className="flex flex-wrap gap-1.5">
                {norm.skills.map((skill) => (
                  <span
                    key={skill.id || skill.name}
                    className="px-2.5 py-1 bg-slate-800 text-slate-200 rounded-lg text-[11px] font-medium border border-slate-700"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <div className="space-y-3 border-t border-slate-800 pt-4 text-xs">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Education</h3>
              <div className="space-y-2">
                {norm.education.map((edu) => (
                  <div key={edu.id || edu.degree} className="space-y-0.5">
                    <p className="font-bold text-white">{edu.degree}</p>
                    <p className="text-slate-400 text-[11px]">{edu.universityName}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="text-[10px] text-slate-600 text-center pt-4 border-t border-slate-800">
          Portfolio & Resume
        </div>
      </aside>

      {/* Main Content Column - Right 8 cols */}
      <main className="md:col-span-8 p-6 sm:p-8 space-y-6">
        {/* Professional Summary */}
        {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
          <section className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} /> About & Statement
            </h2>
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
          </section>
        )}

        {/* Experience Timeline */}
        {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" style={{ color: accentColor }} /> Experience
            </h2>
            <div className="space-y-5 relative pl-4 border-l-2 border-slate-200 dark:border-slate-800 ml-1">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="relative space-y-1">
                  <div
                    className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900"
                    style={{ backgroundColor: accentColor }}
                  />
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
              <FolderGit2 className="w-3.5 h-3.5" style={{ color: accentColor }} /> Featured Work & Projects
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {norm.projects.map((proj) => (
                <div
                  key={proj.id || proj.title}
                  className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs"
                >
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">{proj.title}</h3>
                  {proj.techStack && (
                    <p className="text-[10px] font-mono text-slate-400">Stack: {proj.techStack}</p>
                  )}
                  <SafeHtml html={proj.description} className="text-[11px] text-slate-600 dark:text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
