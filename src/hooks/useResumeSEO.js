import { useEffect } from 'react';
import { updateMetaTags } from '@/lib/seo';
import { TEMPLATES } from '@/templates/registry';

/**
 * Custom React Hook: useResumeSEO
 * Dynamically updates page title, meta description, OpenGraph tags, canonical link,
 * and JSON-LD structured data (Person / ProfilePage schema) for public resume & portfolio profile links,
 * tailored specifically to candidate details and chosen template styles.
 *
 * @param {Object} resumeData Candidate resume or portfolio object
 * @param {Object} options Configuration options
 * @param {string} options.templateId Identifier for the resume template
 * @param {string} options.customTitle Custom title override
 * @param {string} options.customDescription Custom description override
 * @param {boolean} options.isPortfolio Whether this is a portfolio view
 * @param {string} options.canonicalUrl Canonical URL for search engine indexing
 */
export function useResumeSEO(resumeData, options = {}) {
  const {
    templateId = resumeData?.templateId || resumeData?.designSettings?.templateId || 'modern-edge',
    customTitle,
    customDescription,
    isPortfolio = false,
    canonicalUrl = typeof window !== 'undefined' ? window.location.href : '',
  } = options;

  useEffect(() => {
    if (!resumeData) return;

    // 1. Resolve Candidate Info
    const candidateName =
      `${resumeData.firstName || ''} ${resumeData.lastName || ''}`.trim() || 'Professional Candidate';
    const jobTitle = resumeData.jobTitle || 'Professional CV';
    const summary = resumeData.summery || resumeData.summary || '';
    const location = [resumeData.city, resumeData.state, resumeData.country].filter(Boolean).join(', ');
    const photo = resumeData.userPhoto || resumeData.userProfileImage || '';

    // 2. Resolve Template Details
    const matchedTemplate = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
    const templateName = matchedTemplate?.name || 'Professional';
    const templateCategory = matchedTemplate?.category || 'Modern';

    // 3. Extract Top Skills
    const skillsList = (resumeData.skills || [])
      .map((s) => (typeof s === 'string' ? s : s.name))
      .filter(Boolean);
    const topSkillsStr = skillsList.slice(0, 5).join(', ');

    // 4. Construct Dynamic SEO Page Title
    let pageTitle = customTitle;
    if (!pageTitle) {
      if (isPortfolio) {
        pageTitle = `${candidateName} — ${jobTitle} | Interactive Portfolio & Developer Showcase`;
      } else {
        pageTitle = `${candidateName} — ${jobTitle} (${templateName} ${templateCategory}) | Official Resume`;
      }
    }

    // 5. Construct Dynamic Meta Description (~155 chars optimal length)
    let metaDescription = customDescription;
    if (!metaDescription) {
      if (summary) {
        const cleanSummary = summary.replace(/\s+/g, ' ').trim();
        metaDescription = `${candidateName} — ${jobTitle}. ${cleanSummary.slice(0, 115)}${cleanSummary.length > 115 ? '...' : ''}`;
      } else {
        metaDescription = `View the official ${templateName} resume of ${candidateName}, ${jobTitle}${location ? ` based in ${location}` : ''}.${topSkillsStr ? ` Key skills: ${topSkillsStr}.` : ''}`;
      }
    }

    // 6. Keywords
    const keywordsList = [
      candidateName,
      jobTitle,
      `${candidateName} resume`,
      `${candidateName} CV`,
      `${candidateName} portfolio`,
      `${jobTitle} resume`,
      templateName,
      `${templateCategory} Resume Template`,
      location,
      ...skillsList,
    ].filter(Boolean).join(', ');

    // 7. Update Meta Tags & Social Cards via helper
    updateMetaTags({
      title: pageTitle,
      description: metaDescription,
      image: photo,
      url: canonicalUrl,
      type: isPortfolio ? 'website' : 'profile',
      author: candidateName,
      keywords: keywordsList,
    });

    // 8. Update / Set Canonical URL Tag
    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    // 9. Inject / Update Google Schema.org JSON-LD Structured Data
    const schemaId = 'seo-json-ld-resume-schema';
    let schemaScript = document.getElementById(schemaId);
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = schemaId;
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': isPortfolio ? 'ProfilePage' : 'Person',
      name: candidateName,
      jobTitle: jobTitle,
      description: metaDescription,
      image: photo || undefined,
      address: location ? { '@type': 'PostalAddress', addressLocality: location } : undefined,
      knowsAbout: skillsList.length > 0 ? skillsList : undefined,
      url: canonicalUrl,
      sameAs: [
        resumeData.linkedin,
        resumeData.github,
        resumeData.website,
      ].filter(Boolean),
    };

    schemaScript.textContent = JSON.stringify(structuredData);
  }, [resumeData, templateId, customTitle, customDescription, isPortfolio, canonicalUrl]);
}

export default useResumeSEO;
