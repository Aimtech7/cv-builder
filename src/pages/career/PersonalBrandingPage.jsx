import React, { useState } from 'react';
import { 
  Sparkles, Copy, Check, Share2, Globe, Linkedin, MessageSquare, RefreshCw 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function PersonalBrandingPage() {
  const [profession, setProfession] = useState('Senior Registered Nurse & Triage Director');
  const [keyDetails, setKeyDetails] = useState('5+ years at Aga Khan University Hospital, specialized in ICU critical care, clinical safety protocols, and nursing staff mentorship.');
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [branding, setBranding] = useState({
    linkedinHeadline: 'Senior Clinical Nurse & Critical Care Specialist | ICU Triage, Patient Safety & Healthcare Leadership',
    linkedinAbout: `Dedicated healthcare practitioner with 5+ years of clinical experience in critical care and triage leadership at premier medical facilities. Passionate about elevating patient outcomes, implementing evidence-based care protocols, and mentoring rising nursing professionals.\n\nKey Competencies:\n• Critical Care & Emergency Triage\n• Clinical Safety & Quality Improvement\n• Patient Advocacy & Multidisciplinary Coordination`,
    elevatorPitch: `I am a Senior Clinical Nurse with over 5 years of experience leading critical care triage and patient safety initiatives. I specialize in optimizing hospital ward workflows and ensuring world-class care delivery under high-pressure medical environments.`,
    portfolioHero: `Delivering Excellence in Healthcare, Patient Safety & Clinical Leadership.`,
    socialBio: `Senior Clinical Nurse Specialist 🏥 | ICU Critical Care & Patient Advocacy | Passionate about healthcare quality & staff mentorship.`,
  });

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      setBranding({
        linkedinHeadline: `${profession} | Expert in ${keyDetails.slice(0, 60)}...`,
        linkedinAbout: `Accomplished ${profession} with a proven track record of excellence. Experienced in driving operational quality, team coordination, and strategic execution.\n\nCore Highlights:\n• ${keyDetails}`,
        elevatorPitch: `I am a ${profession}. My background centers on ${keyDetails.slice(0, 100)}. I help organizations achieve high-impact outcomes through structured execution and leadership.`,
        portfolioHero: `Transforming Expertise Into Practical Impact — ${profession}.`,
        socialBio: `${profession} | ${keyDetails.slice(0, 80)}...`,
      });
      setLoading(false);
      toast.success('Personal branding copy generated!');
    }, 800);
  };

  const copySection = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
          <Share2 className="w-3.5 h-3.5" /> Professional Online Presence Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Personal Branding Center</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Generate high-converting LinkedIn headlines, About sections, elevator pitches, and social bios grounded in your true credentials.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div>
          <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Your Title / Profession</label>
          <Input
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            placeholder="e.g. Senior Accountant, High School STEM Educator"
            className="text-xs"
          />
        </div>

        <div>
          <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Verified Key Experience & Accomplishments</label>
          <Textarea
            rows={3}
            value={keyDetails}
            onChange={(e) => setKeyDetails(e.target.value)}
            placeholder="e.g. CPA(K) qualified, 4 years corporate auditing at PwC, managed Q3 tax filings..."
            className="text-xs"
          />
        </div>

        <Button onClick={handleGenerate} disabled={loading} className="w-full text-xs font-semibold">
          {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate Personal Branding Assets
        </Button>
      </div>

      {branding && (
        <div className="space-y-4">
          {/* LinkedIn Headline */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Linkedin className="w-3.5 h-3.5 text-blue-600" /> LinkedIn Headline
              </span>
              <Button size="xs" variant="ghost" onClick={() => copySection(branding.linkedinHeadline, 'headline')}>
                {copiedKey === 'headline' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{branding.linkedinHeadline}</p>
          </div>

          {/* LinkedIn About */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Linkedin className="w-3.5 h-3.5 text-blue-600" /> LinkedIn About Section
              </span>
              <Button size="xs" variant="ghost" onClick={() => copySection(branding.linkedinAbout, 'about')}>
                {copiedKey === 'about' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border">
              {branding.linkedinAbout}
            </p>
          </div>

          {/* Elevator Pitch */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-primary" /> 30-Second Elevator Pitch
              </span>
              <Button size="xs" variant="ghost" onClick={() => copySection(branding.elevatorPitch, 'pitch')}>
                {copiedKey === 'pitch' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{branding.elevatorPitch}</p>
          </div>

          {/* Social Bio */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-purple-500" /> Social Media & Website Bio
              </span>
              <Button size="xs" variant="ghost" onClick={() => copySection(branding.socialBio, 'social')}>
                {copiedKey === 'social' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{branding.socialBio}</p>
          </div>
        </div>
      )}
    </div>
  );
}
