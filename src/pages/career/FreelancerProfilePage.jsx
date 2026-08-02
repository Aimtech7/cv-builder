import React, { useState } from 'react';
import { 
  Briefcase, Sparkles, Copy, Check, ExternalLink, Globe, DollarSign, RefreshCw 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function FreelancerProfilePage() {
  const [platform, setPlatform] = useState('Upwork');
  const [profession, setProfession] = useState('Virtual Assistance & Bookkeeping');
  const [experience, setExperience] = useState('');
  const [copiedSection, setCopiedSection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    headline: 'Certified Bookkeeper & Executive Assistant | QuickBooks, Financial Audits & Admin Ops',
    bio: `Top-rated freelance professional providing meticulous financial bookkeeping, payroll administration, and high-level virtual executive support. Over 4+ years of hands-on experience helping businesses streamline operations, reduce tax liabilities, and maintain audit-ready QuickBooks records.`,
    services: [
      'QuickBooks Online & Offline Bookkeeping',
      'Financial Statement Preparation & Auditing',
      'Executive Calendar & Email Management',
      'Invoicing, Accounts Receivable & Payable',
    ],
    hourlyRate: '$25 - $45 / hour',
    proposalTemplate: `Hi [Client Name],\n\nI noticed your requirement for a reliable ${profession} specialist. Having managed full-cycle financial records and administrative workflows for over 4 years, I am confident in delivering immediate value to your project.\n\nHere is how I can assist:\n1. Reconcile past accounts and ensure 100% accuracy.\n2. Streamline daily record-keeping and invoicing.\n3. Deliver clear weekly summaries.\n\nLet's schedule a brief call to discuss your exact requirements. Best regards!`,
  });

  const generateProfile = () => {
    setLoading(true);
    setTimeout(() => {
      setProfile({
        headline: `Expert ${profession} Specialist | High Quality, Timely Delivery & Proven Results`,
        bio: `Dedicated ${profession} consultant with extensive practical expertise. Known for clear communication, attention to detail, and delivering high-value solutions tailored to client goals on ${platform}.`,
        services: [
          `Full-Service ${profession} Consulting`,
          'Custom Project Execution & Quality Auditing',
          'Client Support & Workflow Optimization',
          'Regular Progress Reporting & Revisions',
        ],
        hourlyRate: '$30 - $60 / hour',
        proposalTemplate: `Hello [Client Name],\n\nThank you for posting this opportunity for a ${profession} expert. With a strong track record of success, I can help you complete this project efficiently.\n\nLooking forward to collaborating!`,
      });
      setLoading(false);
      toast.success('Freelance profile generated successfully!');
    }, 800);
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(key);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-2">
          <Globe className="w-3.5 h-3.5" /> High-Converting Freelance Platform Profiles
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Freelancer Profile Generator</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Generate optimized headlines, bios, service lists, and proposals for Upwork, Fiverr, and Freelancer.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Target Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <option value="Upwork">Upwork Profile</option>
              <option value="Fiverr">Fiverr Gig Profile</option>
              <option value="Freelancer">Freelancer.com Profile</option>
              <option value="LinkedIn Freelance">LinkedIn Services Page</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Service / Profession Niche</label>
            <Input
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              placeholder="e.g. Accounting, Content Writing, Electrical Consulting"
              className="text-xs"
            />
          </div>
        </div>

        <Button onClick={generateProfile} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
          {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate Freelancer Profile
        </Button>
      </div>

      {profile && (
        <div className="space-y-4">
          {/* Headline */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400">Profile Headline</span>
              <Button size="xs" variant="ghost" onClick={() => copyToClipboard(profile.headline, 'headline')}>
                {copiedSection === 'headline' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{profile.headline}</p>
          </div>

          {/* Bio */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400">Professional Bio</span>
              <Button size="xs" variant="ghost" onClick={() => copyToClipboard(profile.bio, 'bio')}>
                {copiedSection === 'bio' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">{profile.bio}</p>
          </div>

          {/* Proposal Starter */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400">High-Converting Proposal Starter</span>
              <Button size="xs" variant="ghost" onClick={() => copyToClipboard(profile.proposalTemplate, 'proposal')}>
                {copiedSection === 'proposal' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <pre className="text-xs text-slate-700 dark:text-slate-300 font-sans leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border">
              {profile.proposalTemplate}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
