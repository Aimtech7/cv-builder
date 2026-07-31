/**
 * Resume Engine Data Architecture & Normalization Layer (Phase 2)
 */

export const ALL_SECTION_NAMES = {
  personalDetail: 'Personal Details',
  summery: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
  awards: 'Awards',
  volunteer: 'Volunteer Work',
  publications: 'Publications',
  references: 'References',
  interests: 'Interests',
  customSections: 'Custom Sections',
  sectionManager: 'Section Manager',
};

export const DEFAULT_SECTION_ORDER = [
  'personalDetail',
  'summery',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
  'awards',
  'volunteer',
  'publications',
  'references',
  'interests',
  'customSections',
];

export const SECTION_METADATA = {
  personalDetail: { label: 'Personal Details', icon: 'User', canHide: false },
  summery: { label: 'Professional Summary', icon: 'FileText', canHide: true },
  experience: { label: 'Work Experience', icon: 'Briefcase', canHide: true },
  education: { label: 'Education', icon: 'GraduationCap', canHide: true },
  skills: { label: 'Skills', icon: 'Wrench', canHide: true },
  projects: { label: 'Projects', icon: 'FolderGit2', canHide: true },
  certifications: { label: 'Certifications', icon: 'Award', canHide: true },
  languages: { label: 'Languages', icon: 'Globe', canHide: true },
  awards: { label: 'Awards & Achievements', icon: 'Trophy', canHide: true },
  volunteer: { label: 'Volunteer Experience', icon: 'Heart', canHide: true },
  publications: { label: 'Publications', icon: 'BookOpen', canHide: true },
  references: { label: 'References', icon: 'Users', canHide: true },
  interests: { label: 'Interests', icon: 'Smile', canHide: true },
  customSections: { label: 'Custom Sections', icon: 'PlusCircle', canHide: true },
};

/**
 * Safely normalizes raw stored resume object into complete Phase 2 structured schema
 */
export function normalizeResumeData(raw) {
  if (!raw) raw = {};

  const themeColor = raw.themeColor || raw.designSettings?.themeColor || '#9f5bff';
  
  // Normalize Personal Detail
  const personalDetail = {
    firstName: raw.firstName || raw.personalDetail?.firstName || '',
    lastName: raw.lastName || raw.personalDetail?.lastName || '',
    jobTitle: raw.jobTitle || raw.personalDetail?.jobTitle || '',
    email: raw.email || raw.personalDetail?.email || '',
    phone: raw.phone || raw.personalDetail?.phone || '',
    address: raw.address || raw.personalDetail?.address || '',
    city: raw.city || raw.personalDetail?.city || '',
    country: raw.country || raw.personalDetail?.country || '',
    postalCode: raw.postalCode || raw.personalDetail?.postalCode || '',
    profilePhoto: raw.profilePhoto || raw.personalDetail?.profilePhoto || raw.userPhoto || '',
    userPhoto: raw.userPhoto || raw.profilePhoto || raw.personalDetail?.profilePhoto || '',
    linkedin: raw.linkedin || raw.personalDetail?.linkedin || '',
    github: raw.github || raw.personalDetail?.github || '',
    portfolio: raw.portfolio || raw.personalDetail?.portfolio || '',
    otherLink: raw.otherLink || raw.personalDetail?.otherLink || '',
  };

  // Normalize Experience
  const rawExp = raw.Experience || raw.experience || [];
  const experience = Array.isArray(rawExp)
    ? rawExp.map((exp, idx) => ({
        id: exp.id || `exp_${idx}_${Date.now()}`,
        title: exp.title || exp.jobTitle || '',
        companyName: exp.companyName || exp.company || '',
        city: exp.city || '',
        country: exp.country || '',
        state: exp.state || '',
        startDate: exp.startDate || '',
        endDate: exp.endDate || '',
        currentlyWorking: Boolean(exp.currentlyWorking),
        workSummery: exp.workSummery || exp.description || '',
      }))
    : [];

  // Normalize Education
  const rawEdu = raw.education || [];
  const education = Array.isArray(rawEdu)
    ? rawEdu.map((edu, idx) => ({
        id: edu.id || `edu_${idx}_${Date.now()}`,
        universityName: edu.universityName || edu.institution || '',
        degree: edu.degree || edu.qualification || '',
        major: edu.major || edu.fieldOfStudy || '',
        city: edu.city || '',
        country: edu.country || '',
        startDate: edu.startDate || '',
        endDate: edu.endDate || '',
        currentlyStudying: Boolean(edu.currentlyStudying),
        grade: edu.grade || edu.gpa || '',
        description: edu.description || '',
      }))
    : [];

  // Normalize Skills
  const rawSkills = raw.skills || [];
  const skills = Array.isArray(rawSkills)
    ? rawSkills.map((s, idx) => ({
        id: s.id || `skl_${idx}_${Date.now()}`,
        name: typeof s === 'string' ? s : s.name || '',
        rating: s.rating || 0,
        level: s.level || 'Intermediate',
      }))
    : [];

  // Normalize Projects
  const rawProjects = raw.projects || [];
  const projects = Array.isArray(rawProjects)
    ? rawProjects.map((p, idx) => ({
        id: p.id || `prj_${idx}_${Date.now()}`,
        title: p.title || p.name || '',
        role: p.role || '',
        description: p.description || '',
        techStack: p.techStack || p.technologies || '',
        projectUrl: p.projectUrl || p.url || '',
        repoUrl: p.repoUrl || '',
        startDate: p.startDate || '',
        endDate: p.endDate || '',
      }))
    : [];

  // Normalize Certifications
  const rawCerts = raw.certifications || [];
  const certifications = Array.isArray(rawCerts)
    ? rawCerts.map((c, idx) => ({
        id: c.id || `crt_${idx}_${Date.now()}`,
        name: c.name || c.title || '',
        issuer: c.issuer || c.organization || '',
        issueDate: c.issueDate || '',
        expiryDate: c.expiryDate || '',
        doesNotExpire: Boolean(c.doesNotExpire),
        credentialId: c.credentialId || '',
        credentialUrl: c.credentialUrl || '',
      }))
    : [];

  // Normalize Languages
  const rawLangs = raw.languages || [];
  const languages = Array.isArray(rawLangs)
    ? rawLangs.map((l, idx) => ({
        id: l.id || `lng_${idx}_${Date.now()}`,
        name: l.name || l.language || '',
        proficiency: l.proficiency || 'Professional',
      }))
    : [];

  // Normalize Awards
  const rawAwards = raw.awards || [];
  const awards = Array.isArray(rawAwards)
    ? rawAwards.map((a, idx) => ({
        id: a.id || `awd_${idx}_${Date.now()}`,
        title: a.title || '',
        issuer: a.issuer || '',
        date: a.date || '',
        description: a.description || '',
      }))
    : [];

  // Normalize Volunteer
  const rawVol = raw.volunteer || [];
  const volunteer = Array.isArray(rawVol)
    ? rawVol.map((v, idx) => ({
        id: v.id || `vol_${idx}_${Date.now()}`,
        organization: v.organization || '',
        role: v.role || '',
        location: v.location || '',
        startDate: v.startDate || '',
        endDate: v.endDate || '',
        currentlyVolunteering: Boolean(v.currentlyVolunteering),
        description: v.description || '',
      }))
    : [];

  // Normalize Publications
  const rawPubs = raw.publications || [];
  const publications = Array.isArray(rawPubs)
    ? rawPubs.map((pb, idx) => ({
        id: pb.id || `pub_${idx}_${Date.now()}`,
        title: pb.title || '',
        publisher: pb.publisher || '',
        publicationDate: pb.publicationDate || pb.date || '',
        url: pb.url || '',
        description: pb.description || '',
      }))
    : [];

  // Normalize References
  const rawRef = raw.references || [];
  const references = Array.isArray(rawRef)
    ? rawRef.map((r, idx) => ({
        id: r.id || `ref_${idx}_${Date.now()}`,
        name: r.name || '',
        jobTitle: r.jobTitle || '',
        company: r.company || '',
        email: r.email || '',
        phone: r.phone || '',
        relationship: r.relationship || '',
        textOnly: Boolean(r.textOnly),
      }))
    : [];

  // Normalize Interests
  const rawInt = raw.interests || [];
  const interests = Array.isArray(rawInt)
    ? rawInt.map((i, idx) => ({
        id: i.id || `int_${idx}_${Date.now()}`,
        name: typeof i === 'string' ? i : i.name || '',
      }))
    : [];

  // Normalize Custom Sections
  const rawCustom = raw.customSections || [];
  const customSections = Array.isArray(rawCustom)
    ? rawCustom.map((cs, idx) => ({
        id: cs.id || `cst_${idx}_${Date.now()}`,
        sectionTitle: cs.sectionTitle || `Custom Section ${idx + 1}`,
        entries: Array.isArray(cs.entries)
          ? cs.entries.map((e, eIdx) => ({
              id: e.id || `cste_${eIdx}_${Date.now()}`,
              title: e.title || '',
              subtitle: e.subtitle || '',
              date: e.date || '',
              description: e.description || '',
            }))
          : [],
      }))
    : [];

  // Merge Section Ordering preserving all default keys
  let sectionOrder = Array.isArray(raw.sectionOrder) ? raw.sectionOrder : [];
  DEFAULT_SECTION_ORDER.forEach((key) => {
    if (!sectionOrder.includes(key)) {
      sectionOrder.push(key);
    }
  });

  const hiddenSections = raw.hiddenSections || {};

  return {
    documentId: raw.documentId || raw.resumeId || `res_${Date.now()}`,
    resumeId: raw.resumeId || raw.documentId || `res_${Date.now()}`,
    id: raw.id || raw.documentId || `res_${Date.now()}`,
    userEmail: raw.userEmail || '',
    userName: raw.userName || '',
    title: raw.title || 'Untitled Resume',
    targetJobTitle: raw.targetJobTitle || personalDetail.jobTitle || '',
    templateId: raw.templateId || 'default', // Phase 2 default template ID
    status: raw.status || 'DRAFT',
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
    themeColor: themeColor,
    designSettings: {
      themeColor: themeColor,
      fontFamily: raw.designSettings?.fontFamily || 'sans',
      pageSize: raw.designSettings?.pageSize || 'A4',
    },
    sectionOrder: sectionOrder,
    hiddenSections: hiddenSections,
    // Flat accessors for legacy template compatibility
    firstName: personalDetail.firstName,
    lastName: personalDetail.lastName,
    jobTitle: personalDetail.jobTitle,
    address: personalDetail.address,
    phone: personalDetail.phone,
    email: personalDetail.email,
    city: personalDetail.city,
    country: personalDetail.country,
    postalCode: personalDetail.postalCode,
    profilePhoto: personalDetail.profilePhoto,
    userPhoto: personalDetail.userPhoto || personalDetail.profilePhoto,
    linkedin: personalDetail.linkedin,
    github: personalDetail.github,
    portfolio: personalDetail.portfolio,
    otherLink: personalDetail.otherLink,
    summery: raw.summery || '',
    Experience: experience,
    experience: experience,
    education: education,
    skills: skills,
    projects: projects,
    certifications: certifications,
    languages: languages,
    awards: awards,
    volunteer: volunteer,
    publications: publications,
    references: references,
    interests: interests,
    customSections: customSections,
  };
}

/**
 * Calculates deterministic completion score (0 - 100%) for a resume
 */
export function calculateResumeCompletion(resume) {
  const norm = normalizeResumeData(resume);
  let score = 0;
  const missing = [];

  // Personal Info (20%)
  if (norm.firstName && norm.email && norm.jobTitle) {
    score += 20;
  } else {
    missing.push('Personal Details (Name, Job Title, Email)');
  }

  // Summary (15%)
  if (norm.summery && norm.summery.trim().length > 15) {
    score += 15;
  } else {
    missing.push('Professional Summary');
  }

  // Work Experience OR Projects (30%)
  if (norm.experience.length > 0 || norm.projects.length > 0) {
    score += 30;
  } else {
    missing.push('Work Experience or Projects');
  }

  // Education (15%)
  if (norm.education.length > 0) {
    score += 15;
  } else {
    missing.push('Education background');
  }

  // Skills (10%)
  if (norm.skills.length >= 2) {
    score += 10;
  } else {
    missing.push('At least 2 Skills');
  }

  // Additional section like Certifications, Languages, Projects, etc. (10%)
  const hasExtra =
    norm.certifications.length > 0 ||
    norm.languages.length > 0 ||
    norm.volunteer.length > 0 ||
    norm.awards.length > 0 ||
    norm.customSections.length > 0;

  if (hasExtra) {
    score += 10;
  } else {
    missing.push('Additional details (Languages, Certifications, etc.)');
  }

  const percentage = Math.min(100, score);
  const status = percentage >= 80 ? 'COMPLETE' : 'DRAFT';

  return {
    percentage,
    status,
    missingItems: missing,
  };
}

/**
 * Reusable helper for clean date range display without invalid values
 */
export function formatResumeDate(startDate, endDate, currentlyActive = false, defaultActiveLabel = 'Present') {
  if (!startDate && !endDate && !currentlyActive) return '';

  const formatSingle = (val) => {
    if (!val) return '';
    // If format is YYYY-MM
    if (/^\d{4}-\d{2}$/.test(val)) {
      const [year, month] = val.split('-');
      const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    // If format is YYYY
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
