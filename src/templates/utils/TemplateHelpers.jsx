import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  ExternalLink,
  Award,
  BookOpen,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Heart,
  Smile,
  Trophy,
  User,
  Users,
  Wrench,
  PlusCircle,
  FileText,
} from 'lucide-react';

/**
 * Reusable Helper: Format dates cleanly
 */
export function formatResumeDate(startDate, endDate, currentlyActive = false, defaultActiveLabel = 'Present') {
  if (!startDate && !endDate && !currentlyActive) return '';

  const formatSingle = (val) => {
    if (!val) return '';
    if (/^\d{4}-\d{2}$/.test(val)) {
      const [year, month] = val.split('-');
      const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    if (/^\d{4}$/.test(val)) return val;
    return val;
  };

  const startStr = formatSingle(startDate);
  if (currentlyActive) {
    return startStr ? `${startStr} – ${defaultActiveLabel}` : defaultActiveLabel;
  }

  const endStr = formatSingle(endDate);
  if (startStr && endStr) {
    return `${startStr} – ${endStr}`;
  }
  return startStr || endStr || '';
}

/**
 * Helper: Safely renders HTML string or text paragraph
 */
export function SafeHtml({ html, className = '' }) {
  if (!html) return null;

  // Simple check for HTML tags
  const containsTags = /<[a-z][\s\S]*>/i.test(html);

  if (containsTags) {
    // Basic sanitization replacing obvious script tags
    const sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    return (
      <div
        className={`prose dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    );
  }

  return <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${className}`}>{html}</p>;
}

/**
 * Helper: Checks if a section key has actual content
 */
export function hasSectionContent(resume, sectionKey) {
  if (!resume) return false;

  switch (sectionKey) {
    case 'personalDetail':
      return Boolean(resume.firstName || resume.lastName || resume.email || resume.phone);
    case 'summery':
      return Boolean(resume.summery && resume.summery.trim().length > 0);
    case 'experience':
      return Array.isArray(resume.experience) && resume.experience.length > 0;
    case 'education':
      return Array.isArray(resume.education) && resume.education.length > 0;
    case 'skills':
      return Array.isArray(resume.skills) && resume.skills.length > 0;
    case 'projects':
      return Array.isArray(resume.projects) && resume.projects.length > 0;
    case 'certifications':
      return Array.isArray(resume.certifications) && resume.certifications.length > 0;
    case 'languages':
      return Array.isArray(resume.languages) && resume.languages.length > 0;
    case 'awards':
      return Array.isArray(resume.awards) && resume.awards.length > 0;
    case 'volunteer':
      return Array.isArray(resume.volunteer) && resume.volunteer.length > 0;
    case 'publications':
      return Array.isArray(resume.publications) && resume.publications.length > 0;
    case 'references':
      return Array.isArray(resume.references) && resume.references.length > 0;
    case 'interests':
      return Array.isArray(resume.interests) && resume.interests.length > 0;
    case 'customSections':
      return Array.isArray(resume.customSections) && resume.customSections.length > 0;
    default:
      return false;
  }
}

/**
 * Icon Map for section headers
 */
const SECTION_ICONS = {
  personalDetail: User,
  summery: FileText,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  projects: FolderGit2,
  certifications: Award,
  languages: Globe,
  awards: Trophy,
  volunteer: Heart,
  publications: BookOpen,
  references: Users,
  interests: Smile,
  customSections: PlusCircle,
};

export function getSectionIcon(key) {
  return SECTION_ICONS[key] || FileText;
}

/**
 * Reusable Section Wrapper
 */
export function SectionWrapper({
  title,
  accentColor,
  children,
  sectionKey,
  variant = 'line', // 'line' | 'block' | 'boxed' | 'underline' | 'minimal' | 'badge'
  className = '',
  titleClassName = '',
}) {
  const IconComponent = sectionKey ? getSectionIcon(sectionKey) : null;

  if (variant === 'block') {
    return (
      <section className={`mb-5 break-inside-avoid ${className}`}>
        <div
          className="px-3 py-1.5 rounded-md text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 mb-3"
          style={{ backgroundColor: accentColor || '#4f46e5' }}
        >
          {IconComponent && <IconComponent className="w-3.5 h-3.5" />}
          <span>{title}</span>
        </div>
        <div>{children}</div>
      </section>
    );
  }

  if (variant === 'underline') {
    return (
      <section className={`mb-5 break-inside-avoid ${className}`}>
        <h2
          className={`text-sm font-bold uppercase tracking-wider pb-1 mb-3 border-b-2 flex items-center gap-2 ${titleClassName}`}
          style={{ borderColor: accentColor || '#4f46e5', color: accentColor || '#4f46e5' }}
        >
          {IconComponent && <IconComponent className="w-4 h-4" />}
          {title}
        </h2>
        <div>{children}</div>
      </section>
    );
  }

  if (variant === 'boxed') {
    return (
      <section className={`mb-5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 break-inside-avoid ${className}`}>
        <h2
          className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2"
          style={{ color: accentColor || '#4f46e5' }}
        >
          {IconComponent && <IconComponent className="w-4 h-4" />}
          {title}
        </h2>
        <div>{children}</div>
      </section>
    );
  }

  if (variant === 'badge') {
    return (
      <section className={`mb-5 break-inside-avoid ${className}`}>
        <div className="flex items-center gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full text-white uppercase tracking-wider shadow-xs"
            style={{ backgroundColor: accentColor || '#4f46e5' }}
          >
            {IconComponent && <IconComponent className="w-3.5 h-3.5" />}
            {title}
          </span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
        </div>
        <div>{children}</div>
      </section>
    );
  }

  if (variant === 'minimal') {
    return (
      <section className={`mb-4 break-inside-avoid ${className}`}>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
          {title}
        </h2>
        <div>{children}</div>
      </section>
    );
  }

  // Default 'line'
  return (
    <section className={`mb-5 break-inside-avoid ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <h2
          className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${titleClassName}`}
          style={{ color: accentColor || '#4f46e5' }}
        >
          {title}
        </h2>
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" style={{ opacity: 0.6 }} />
      </div>
      <div>{children}</div>
    </section>
  );
}

/**
 * Skill Rating Progress Bar
 */
export function SkillRatingBar({ rating = 0, level = '', accentColor = '#4f46e5' }) {
  const stars = Math.min(5, Math.max(0, rating));

  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${(stars / 5) * 100}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>
      {level && <span className="text-[10px] text-slate-500 font-mono shrink-0">{level}</span>}
    </div>
  );
}

/**
 * Font Class Mapping for Typography Presets
 */
export function getFontFamilyClass(fontFamily = 'sans') {
  switch (fontFamily) {
    case 'serif':
    case 'Merriweather':
    case 'Playfair Display':
      return 'font-serif';
    case 'mono':
    case 'Fira Code':
    case 'Space Grotesk':
      return 'font-mono';
    case 'modern':
    case 'Outfit':
    case 'Plus Jakarta':
      return 'font-sans tracking-tight';
    case 'sans':
    default:
      return 'font-sans';
  }
}
