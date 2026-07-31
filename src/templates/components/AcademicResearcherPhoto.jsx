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
  Globe,
  Briefcase,
  GraduationCap,
  BookOpen,
  Award,
  User,
  FlaskConical,
} from 'lucide-react';

export default function AcademicResearcherPhoto({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#0f766e';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');
  const userPhoto = norm.userPhoto || norm.profilePhoto;
  const hiddenSections = norm.hiddenSections || {};

  return (
    <div className={`min-h-[842px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass} p-8 sm:p-12 space-y-8`}>
      {/* Elegant Academic Header with Framed Portrait */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 pb-6 border-b-2 border-slate-900 dark:border-slate-100">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          {/* Framed Oval Headshot */}
          <div className="relative shrink-0">
            <div
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 p-1 bg-slate-50 dark:bg-slate-950 shadow-lg overflow-hidden"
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
                  <User className="w-12 h-12 text-slate-400" />
                </div>
              )}
            </div>
            <div
              className="absolute bottom-0 right-0 p-1.5 rounded-full text-white shadow-md"
              style={{ backgroundColor: accentColor }}
            >
              <FlaskConical className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-3xl font-serif font-black tracking-tight text-slate-900 dark:text-slate-100">
              {norm.firstName} {norm.lastName}
            </h1>
            {norm.jobTitle && (
              <p className="text-xs font-sans font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">
                {norm.jobTitle}
              </p>
            )}

            {/* Academic Affiliation / Location */}
            {(norm.city || norm.country) && (
              <p className="text-xs text-slate-500 font-sans flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {[norm.city, norm.country].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Academic Contact Card */}
        <div className="space-y-1.5 text-xs font-sans text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0 min-w-[220px]">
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
          {norm.portfolio && (
            <div className="flex items-center gap-2 truncate">
              <Globe className="w-3.5 h-3.5 text-slate-400" /> <span className="truncate">{norm.portfolio}</span>
            </div>
          )}
        </div>
      </div>

      {/* Research Statement & Summary */}
      {!hiddenSections.summery && hasSectionContent(norm, 'summery') && (
        <section className="space-y-2">
          <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800">
            Research Statement & Profile
          </h2>
          <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed" />
        </section>
      )}

      {/* Academic Experience & Research */}
      {!hiddenSections.experience && hasSectionContent(norm, 'experience') && (
        <section className="space-y-4">
          <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" style={{ color: accentColor }} /> Academic & Professional Experience
          </h2>
          <div className="space-y-4">
            {norm.experience.map((exp) => (
              <div key={exp.id || exp.title} className="space-y-1">
                <div className="flex justify-between items-baseline flex-wrap gap-1">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {exp.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 font-sans">
                      {exp.companyName} {[exp.city, exp.state].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}
                  </span>
                </div>
                <SafeHtml html={exp.workSummery} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Publications */}
      {!hiddenSections.publications && hasSectionContent(norm, 'publications') && (
        <section className="space-y-3">
          <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" style={{ color: accentColor }} /> Selected Publications
          </h2>
          <div className="space-y-2 text-xs">
            {norm.publications.map((pub) => (
              <div key={pub.id || pub.title} className="space-y-0.5">
                <p className="font-bold text-slate-900 dark:text-slate-100">&quot;{pub.title}&quot;</p>
                <p className="text-slate-500 italic">{pub.publisher} {pub.releaseDate && `(${pub.releaseDate})`}</p>
                <SafeHtml html={pub.summary} className="text-[11px] text-slate-600 dark:text-slate-300" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Grants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {!hiddenSections.education && hasSectionContent(norm, 'education') && (
          <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" style={{ color: accentColor }} /> Education & Degrees
            </h2>
            <div className="space-y-3 text-xs">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="space-y-0.5">
                  <p className="font-bold text-slate-900 dark:text-slate-100">{edu.degree}</p>
                  <p className="text-slate-500 text-[11px] font-sans">{edu.universityName}</p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {!hiddenSections.awards && hasSectionContent(norm, 'awards') && (
          <section className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" style={{ color: accentColor }} /> Grants, Honors & Awards
            </h2>
            <div className="space-y-2 text-xs">
              {norm.awards.map((award) => (
                <div key={award.id || award.title}>
                  <p className="font-bold text-slate-900 dark:text-slate-100">{award.title}</p>
                  <p className="text-[11px] text-slate-500 font-sans">{award.issuer} {award.date && `• ${award.date}`}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
