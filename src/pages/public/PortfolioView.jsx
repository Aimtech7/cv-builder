import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPortfolioBySlug } from '@/lib/publicService';
import { updateMetaTags } from '@/lib/seo';
import { Button } from '@/components/ui/button';
import {
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Download,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function PortfolioView() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      const res = getPortfolioBySlug(slug);
      if (res.success) {
        setData(res);
      }
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (data?.resume) {
      const { resume, config } = data;
      const candidateName = `${resume.firstName || ''} ${resume.lastName || ''}`.trim() || 'Professional';
      const jobTitle = resume.jobTitle || 'Portfolio';
      const customTagline = config?.customTagline || resume.summery || '';

      const pageTitle = `${candidateName} — ${jobTitle} | Personal Portfolio`;
      const desc = customTagline || `Explore ${candidateName}'s projects, work experience, and developer portfolio.`;
      const photo = resume.userPhoto || resume.userProfileImage || '';
      const skillsStr = (resume.skills || []).map((s) => s.name || s).join(', ');

      updateMetaTags({
        title: pageTitle,
        description: desc,
        image: photo,
        url: window.location.href,
        type: 'website',
        author: candidateName,
        keywords: `${candidateName}, ${jobTitle}, developer portfolio, projects, software engineer${skillsStr ? `, ${skillsStr}` : ''}`,
      });
    }
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <Sparkles className="h-8 w-8 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Portfolio Not Found</h1>
          <p className="text-slate-400 text-sm">This portfolio URL is invalid or private.</p>
        </div>
      </div>
    );
  }

  const { resume, config } = data;
  const isCreative = config.theme === 'creative-studio';

  return (
    <div className={`min-h-screen ${isCreative ? 'bg-slate-950 text-slate-100' : 'bg-slate-900 text-slate-100'} font-sans`}>
      {/* Header Bar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-bold text-lg text-white tracking-tight">
            {resume.firstName} {resume.lastName}
          </span>

          <Button
            size="sm"
            onClick={() => window.print()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
          >
            <Download className="h-3.5 w-3.5" /> Save CV
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        <div className="md:col-span-2 space-y-4">
          <span className="inline-block px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-xs font-semibold">
            {resume.jobTitle || 'Professional Engineer'}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Hi, I&apos;m {resume.firstName}.
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-2xl">
            {config.customTagline || resume.summery || 'Building high-impact modern applications.'}
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            {resume.email && (
              <a href={`mailto:${resume.email}`} className="text-xs text-slate-300 hover:text-indigo-400 flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-indigo-400" /> {resume.email}
              </a>
            )}
            {resume.city && (
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-indigo-400" /> {resume.city}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 pt-4">
            {config.socialLinks?.github && (
              <a href={config.socialLinks.github} target="_blank" rel="noopener noreferrer" className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-200">
                <Github className="h-4 w-4" />
              </a>
            )}
            {config.socialLinks?.linkedin && (
              <a href={config.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sky-400">
                <Linkedin className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {resume.userPhoto && (
          <div className="flex justify-center">
            <img
              src={resume.userPhoto}
              alt={resume.firstName}
              className="w-48 h-48 rounded-2xl object-cover border-2 border-indigo-500/30 shadow-2xl"
            />
          </div>
        )}
      </section>

      {/* Projects Grid Section */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-800/80">
          <div className="flex items-center gap-2 mb-8">
            <FolderGit2 className="h-5 w-5 text-indigo-400" />
            <h2 className="text-2xl font-bold text-white">Featured Projects</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {resume.projects.map((p, i) => (
              <div key={i} className="bg-slate-800/50 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-indigo-500/40 transition-colors">
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-lg text-indigo-300">{p.title}</h3>
                  {p.projectUrl && (
                    <a href={p.projectUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>
                {p.techStack && (
                  <span className="text-[11px] font-mono text-indigo-400 block pt-1">
                    Stack: {p.techStack}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Work Experience Timeline */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-800/80">
          <div className="flex items-center gap-2 mb-8">
            <Briefcase className="h-5 w-5 text-indigo-400" />
            <h2 className="text-2xl font-bold text-white">Work Experience</h2>
          </div>

          <div className="space-y-6">
            {resume.experience.map((exp, i) => (
              <div key={i} className="bg-slate-800/30 border border-slate-800/80 p-6 rounded-2xl space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-white">{exp.title}</h3>
                  <span className="text-xs text-indigo-400 font-mono">
                    {exp.startDate} — {exp.currentlyWorking ? 'Present' : exp.endDate}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-400 block">{exp.companyName || exp.company}</span>
                {exp.workSummery && (
                  <div
                    className="text-xs text-slate-300 prose prose-invert max-w-none pt-2"
                    dangerouslySetInnerHTML={{ __html: exp.workSummery }}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {resume.skills && resume.skills.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-800/80">
          <div className="flex items-center gap-2 mb-6">
            <Code2 className="h-5 w-5 text-indigo-400" />
            <h2 className="text-2xl font-bold text-white">Technical Skills</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {resume.skills.map((s, i) => (
              <span key={i} className="px-3 py-1.5 bg-slate-800 border border-slate-700/80 text-slate-200 rounded-lg text-xs font-medium">
                {typeof s === 'string' ? s : s.name}
              </span>
            ))}
          </div>
        </section>
      )}

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {resume.firstName} {resume.lastName}. Built with AI CV Builder.
      </footer>
    </div>
  );
}
