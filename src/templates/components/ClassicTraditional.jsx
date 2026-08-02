import React from 'react';
import { normalizeResumeData } from '../../lib/resumeModel';
import {
  formatResumeDate,
  SafeHtml,
  hasSectionContent,
  SectionWrapper,
  SkillRatingBar,
  getFontFamilyClass,
} from '../utils/TemplateHelpers';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

export default function ClassicTraditional({ resume, designSettings }) {
  const norm = normalizeResumeData(resume);
  const accentColor = designSettings?.themeColor || norm.themeColor || '#1e293b';
  const fontClass = getFontFamilyClass(designSettings?.fontFamily || 'serif');

  const sectionOrder = norm.sectionOrder || [];
  const hiddenSections = norm.hiddenSections || {};

  const renderSection = (key) => {
    if (hiddenSections[key] || !hasSectionContent(norm, key)) return null;

    switch (key) {
      case 'summery':
        return (
          <SectionWrapper key={key} title="Professional Summary" accentColor={accentColor} variant="line">
            <SafeHtml html={norm.summery} className="text-slate-700 dark:text-slate-300" />
          </SectionWrapper>
        );

      case 'experience':
        return (
          <SectionWrapper key={key} title="Work Experience" accentColor={accentColor} variant="line">
            <div className="space-y-4">
              {norm.experience.map((exp) => (
                <div key={exp.id || exp.title} className="space-y-1">
                  <div className="flex justify-between items-baseline flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {exp.title}{' '}
                      {exp.companyName && (
                        <span className="font-normal text-slate-600 dark:text-slate-400">
                          | {exp.companyName}
                        </span>
                      )}
                    </h3>
                    <span className="text-xs font-mono text-slate-500">
                      {formatResumeDate(exp.startDate, exp.endDate, exp.currentlyWorking)}
                    </span>
                  </div>
                  {(exp.city || exp.country) && (
                    <p className="text-xs text-slate-500 italic">
                      {[exp.city, exp.country].filter(Boolean).join(', ')}
                    </p>
                  )}
                  <SafeHtml html={exp.workSummery} className="text-slate-700 dark:text-slate-300 text-xs" />
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'education':
        return (
          <SectionWrapper key={key} title="Education" accentColor={accentColor} variant="line">
            <div className="space-y-3">
              {norm.education.map((edu) => (
                <div key={edu.id || edu.degree} className="space-y-0.5">
                  <div className="flex justify-between items-baseline flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {edu.degree} {edu.major && `in ${edu.major}`}
                    </h3>
                    <span className="text-xs font-mono text-slate-500">
                      {formatResumeDate(edu.startDate, edu.endDate, edu.currentlyStudying)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                    {edu.universityName}{' '}
                    {[edu.city, edu.country].filter(Boolean).length > 0 &&
                      `— ${[edu.city, edu.country].filter(Boolean).join(', ')}`}
                  </p>
                  {edu.grade && <p className="text-xs text-slate-500 italic">Grade: {edu.grade}</p>}
                  {edu.description && <SafeHtml html={edu.description} className="text-xs text-slate-600" />}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'skills':
        return (
          <SectionWrapper key={key} title="Skills & Competencies" accentColor={accentColor} variant="line">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {norm.skills.map((skill) => (
                <div key={skill.id || skill.name} className="space-y-1">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {skill.name}
                  </span>
                  {skill.rating > 0 && (
                    <SkillRatingBar rating={skill.rating} level={skill.level} accentColor={accentColor} />
                  )}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'projects':
        return (
          <SectionWrapper key={key} title="Key Projects" accentColor={accentColor} variant="line">
            <div className="space-y-3">
              {norm.projects.map((prj) => (
                <div key={prj.id || prj.title} className="space-y-1">
                  <div className="flex justify-between items-baseline flex-wrap">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {prj.title} {prj.role && <span className="font-normal text-slate-500">({prj.role})</span>}
                    </h3>
                    {prj.startDate && (
                      <span className="text-xs font-mono text-slate-500">
                        {formatResumeDate(prj.startDate, prj.endDate)}
                      </span>
                    )}
                  </div>
                  {prj.techStack && (
                    <p className="text-[11px] font-mono text-slate-500">Technologies: {prj.techStack}</p>
                  )}
                  <SafeHtml html={prj.description} className="text-xs text-slate-700" />
                  {prj.projectUrl && (
                    <a
                      href={prj.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] underline hover:opacity-80 block"
                      style={{ color: accentColor }}
                    >
                      {prj.projectUrl}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'certifications':
        return (
          <SectionWrapper key={key} title="Certifications" accentColor={accentColor} variant="line">
            <div className="space-y-2">
              {norm.certifications.map((crt) => (
                <div key={crt.id || crt.name} className="flex justify-between items-baseline text-xs">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{crt.name}</span>
                    {crt.issuer && <span className="text-slate-500"> — {crt.issuer}</span>}
                  </div>
                  <span className="font-mono text-slate-400">
                    {formatResumeDate(crt.issueDate, crt.expiryDate, crt.doesNotExpire, 'No Expiry')}
                  </span>
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'languages':
        return (
          <SectionWrapper key={key} title="Languages" accentColor={accentColor} variant="line">
            <div className="flex flex-wrap gap-4 text-xs">
              {norm.languages.map((lang) => (
                <div key={lang.id || lang.name}>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{lang.name}</span>
                  {lang.proficiency && (
                    <span className="text-slate-500 font-mono"> ({lang.proficiency})</span>
                  )}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'awards':
        return (
          <SectionWrapper key={key} title="Honors & Awards" accentColor={accentColor} variant="line">
            <div className="space-y-2">
              {norm.awards.map((awd) => (
                <div key={awd.id || awd.title} className="text-xs">
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>{awd.title}</span>
                    <span className="font-mono text-slate-400">{awd.date}</span>
                  </div>
                  {awd.issuer && <p className="text-slate-500 italic">{awd.issuer}</p>}
                  {awd.description && <p className="text-slate-600 mt-0.5">{awd.description}</p>}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'volunteer':
        return (
          <SectionWrapper key={key} title="Volunteer Experience" accentColor={accentColor} variant="line">
            <div className="space-y-2">
              {norm.volunteer.map((vol) => (
                <div key={vol.id || vol.role} className="text-xs space-y-0.5">
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>
                      {vol.role} — {vol.organization}
                    </span>
                    <span className="font-mono text-slate-400">
                      {formatResumeDate(vol.startDate, vol.endDate, vol.currentlyVolunteering)}
                    </span>
                  </div>
                  <SafeHtml html={vol.description} className="text-slate-600" />
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'publications':
        return (
          <SectionWrapper key={key} title="Publications" accentColor={accentColor} variant="line">
            <div className="space-y-2 text-xs">
              {norm.publications.map((pub) => (
                <div key={pub.id || pub.title} className="space-y-0.5">
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>{pub.title}</span>
                    <span className="font-mono text-slate-400">{pub.publicationDate}</span>
                  </div>
                  {pub.publisher && <p className="text-slate-500 italic">{pub.publisher}</p>}
                  {pub.description && <SafeHtml html={pub.description} className="text-slate-600" />}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'references':
        return (
          <SectionWrapper key={key} title="References" accentColor={accentColor} variant="line">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {norm.references.map((ref) => (
                <div key={ref.id || ref.name} className="p-2.5 rounded border border-slate-200 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-slate-100">{ref.name}</p>
                  {!ref.textOnly && (
                    <>
                      {ref.jobTitle && <p className="text-slate-600">{ref.jobTitle} {ref.company && `at ${ref.company}`}</p>}
                      {ref.email && <p className="text-slate-500">{ref.email}</p>}
                      {ref.phone && <p className="text-slate-500">{ref.phone}</p>}
                    </>
                  )}
                </div>
              ))}
            </div>
          </SectionWrapper>
        );

      case 'interests':
        return (
          <SectionWrapper key={key} title="Interests" accentColor={accentColor} variant="line">
            <p className="text-xs text-slate-700 dark:text-slate-300">
              {norm.interests.map((i) => i.name).join(' • ')}
            </p>
          </SectionWrapper>
        );

      case 'customSections':
        return (
          <React.Fragment key={key}>
            {norm.customSections.map((cs) => (
              <SectionWrapper key={cs.id} title={cs.sectionTitle} accentColor={accentColor} variant="line">
                <div className="space-y-3">
                  {cs.entries.map((e) => (
                    <div key={e.id} className="space-y-0.5 text-xs">
                      <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                        <span>{e.title} {e.subtitle && <span className="font-normal text-slate-500">({e.subtitle})</span>}</span>
                        {e.date && <span className="font-mono text-slate-400">{e.date}</span>}
                      </div>
                      <SafeHtml html={e.description} className="text-slate-600" />
                    </div>
                  ))}
                </div>
              </SectionWrapper>
            ))}
          </React.Fragment>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`p-8 sm:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${fontClass}`}>
      {/* Header */}
      <header className="text-center pb-6 mb-6 border-b-2" style={{ borderColor: accentColor }}>
        {norm.userPhoto && (
          <div className="flex justify-center mb-3">
            <img
              src={norm.userPhoto}
              alt={`${norm.firstName} ${norm.lastName}`}
              className="w-20 h-20 rounded-full object-cover border-2 shadow-sm"
              style={{ borderColor: accentColor }}
            />
          </div>
        )}
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-slate-900 dark:text-slate-100 mb-1">
          {norm.firstName} {norm.lastName}
        </h1>
        {norm.jobTitle && (
          <p className="text-sm font-medium tracking-widest uppercase mb-3" style={{ color: accentColor }}>
            {norm.jobTitle}
          </p>
        )}

        {/* Contact Links Bar */}
        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          {norm.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-slate-400" /> {norm.email}
            </span>
          )}
          {norm.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-400" /> {norm.phone}
            </span>
          )}
          {(norm.city || norm.country) && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" /> {[norm.city, norm.country].filter(Boolean).join(', ')}
            </span>
          )}
          {norm.linkedin && (
            <a href={norm.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
              <Linkedin className="w-3 h-3 text-slate-400" /> LinkedIn
            </a>
          )}
          {norm.github && (
            <a href={norm.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
              <Github className="w-3 h-3 text-slate-400" /> GitHub
            </a>
          )}
          {norm.portfolio && (
            <a href={norm.portfolio} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
              <Globe className="w-3 h-3 text-slate-400" /> Portfolio
            </a>
          )}
        </div>
      </header>

      {/* Main Content Rendered according to Section Order */}
      <main className="space-y-4">
        {sectionOrder.filter((k) => k !== 'personalDetail').map((key) => renderSection(key))}
      </main>
    </div>
  );
}
