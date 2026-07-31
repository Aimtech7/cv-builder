import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  User,
  Terminal,
  Cpu,
} from 'lucide-react';

export default function TechLeadPhoto({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#0284c7';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'mono');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`min-h-[842px] bg-slate-950 text-slate-100 ${fontClass} p-6 sm:p-10 space-y-6`}>
      {/* Dark Tech Header with Glowing Avatar */}
      <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Accent Glow backdrop */}
        <div
          className="absolute -top-20 -left-20 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: accentColor }}
        />

        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left relative z-10">
          {/* Circular Tech Photo Headshot */}
          <div className="relative shrink-0">
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-1 bg-slate-950 border-2 shadow-2xl overflow-hidden"
              style={{ borderColor: accentColor }}
            >
              {userPhoto ? (
                <img
                  src={userPhoto}
                  alt={`${norm.firstName} ${norm.lastName}`}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-900 rounded-xl">
                  <User className="w-10 h-10 text-slate-500" />
                </div>
              )}
            </div>
            <div
              className="absolute -bottom-2 -right-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-white shadow-md flex items-center gap-1"
              style={{ backgroundColor: accentColor }}
            >
              <Cpu className="w-3 h-3" /> TECH LEAD
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-slate-800 text-[10px] font-mono text-slate-300 border border-slate-700">
              <Terminal className="w-3 h-3 text-emerald-400" /> ~/senior-tech-architect
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {norm.firstName} <span style={{ color: accentColor }}>{norm.lastName}</span>
            </h1>
            {norm.jobTitle && (
              <p className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                {norm.jobTitle}
              </p>
            )}
          </div>
        </div>

        {/* Tech Quick Contact Box */}
        <div className="space-y-1.5 text-xs text-slate-300 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 shrink-0 min-w-[200px] font-mono">
          {norm.email && (
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{norm.email}</span>
            </div>
          )}
          {norm.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{norm.phone}</span>
            </div>
          )}
          {(norm.city || norm.country) && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{[norm.city, norm.country].filter(Boolean).join(', ')}</span>
            </div>
          )}
          {norm.github && (
            <div className="flex items-center gap-2 truncate">
              <Github className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{norm.github.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Summary / System Prompt */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <section className="space-y-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
          <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5" style={{ color: accentColor }} /> System Overview & Summary
          </h2>
          <SafeHtml html={norm.summery} className="text-slate-300 text-xs sm:text-sm leading-relaxed" />
        </section>
      )}

      {/* Main Grid: Work History & Tech Stack */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Work History - 8 cols */}
        <div className="md:col-span-8 space-y-6">
          {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
            <section className="space-y-4">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-800 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" style={{ color: accentColor }} /> Engineering Experience
              </h2>
              <div className="space-y-4">
                {norm.experience.map((exp) => (
                  <div
                    key={exp.id || exp.title}
                    className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1.5"
                  >
                    <div className="flex justify-between items-start flex-wrap gap-1">
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                          {exp.title}
                        </h3>
                        <p className="text-xs font-mono text-slate-400">
                          @ {exp.companyName} {[exp.city, exp.state].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}
                      </span>
                    </div>
                    <SafeHtml html={exp.workSummery} className="text-xs text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Key Projects */}
          {!hiddenSections.projects && hasSectionContent(norm, 'projects') && (
            <section className="space-y-3">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-800 flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5" style={{ color: accentColor }} /> Key Architecture & Repositories
              </h2>
              <div className="space-y-3">
                {norm.projects.map((proj) => (
                  <div key={proj.id || proj.title} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1 text-xs">
                    <div className="flex justify-between items-baseline">
                      <h3 className="font-bold text-white">{proj.title}</h3>
                      {proj.startDate && (
                        <span className="text-[10px] font-mono text-slate-500">
                          {formatResumeDate(proj.startDate, proj.endDate)}
                        </span>
                      )}
                    </div>
                    {proj.techStack && (
                      <p className="text-[10px] font-mono text-emerald-400">Stack: {proj.techStack}</p>
                    )}
                    <SafeHtml html={proj.description} className="text-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Column - 4 cols */}
        <div className="md:col-span-4 space-y-6">
          {/* Tech Stack Pills */}
          {!hiddenSections.skills && hasSectionContent(norm, 'skills') && (
            <section className="space-y-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" style={{ color: accentColor }} /> Tech Stack & Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {norm.skills.map((s) => (
                  <span
                    key={s.id || s.name}
                    className="px-2 py-1 bg-slate-950 text-slate-200 rounded-md text-[11px] font-mono border border-slate-800"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {!hiddenSections.education && hasSectionContent(norm, 'education') && (
            <section className="space-y-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" style={{ color: accentColor }} /> Degrees & Education
              </h2>
              <div className="space-y-3 text-xs">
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
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
