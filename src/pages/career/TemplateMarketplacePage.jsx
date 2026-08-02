import React, { useState } from 'react';
import { 
  Layout, Sparkles, Eye, Check, Search, Filter, Layers, ArrowRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const TEMPLATES = [
  {
    id: 't-nursing',
    name: 'Clinical Nursing & Triage CV',
    profession: 'Healthcare / Nursing',
    description: 'Structure tailored for registered nurses, ICU practitioners, and triage managers. Features dedicated certifications & clinical skills section.',
    tags: ['Clinical Care', 'JCI Compliant', 'Hospital Audits'],
    tier: 'Free',
  },
  {
    id: 't-teacher',
    name: 'CBC & STEM Educator Master CV',
    profession: 'Teacher / Educator',
    description: 'Designed for high school and primary educators. Emphasizes TSC registration, lesson planning, student performance, and pedagogy certifications.',
    tags: ['TSC Compliant', 'IGCSE/A-Level', 'CBC Approved'],
    tier: 'Free',
  },
  {
    id: 't-accountant',
    name: 'Executive Financial Auditor & CPA(K)',
    profession: 'Accountant / Finance',
    description: 'High-impact layout for corporate accountants, auditors, and financial controllers. Includes prominent ICPAK verification and audit ledger breakdown.',
    tags: ['CPA(K)', 'IFRS Standard', 'Big4 Format'],
    tier: 'Pro',
  },
  {
    id: 't-software',
    name: 'Senior Full-Stack & Systems Engineer',
    profession: 'Software Developer',
    description: 'Modern single or two-page tech resume with clean code skill grouping, project impact links, and system architecture achievements.',
    tags: ['ATS 99%', 'Tech Architecture', 'GitHub Ready'],
    tier: 'Pro',
  },
  {
    id: 't-ngo',
    name: 'NGO Grant & Project Manager CV',
    profession: 'NGO / Project Management',
    description: 'Tailored for USAID, UN, and international NGO leadership. Focuses on grant monitoring, M&E metrics, stakeholder budgets, and field operations.',
    tags: ['USAID/UN Format', 'M&E Certified', 'Grant Writing'],
    tier: 'Premium',
  },
  {
    id: 't-driver',
    name: 'Commercial Logistics & Fleet Logistics CV',
    profession: 'Logistics / Driver',
    description: 'Clean, professional structure highlighting driving licenses, fleet maintenance records, safety audits, and route optimization experience.',
    tags: ['Class BCE License', 'Fleet Management', 'Customs Docs'],
    tier: 'Free',
  },
];

export default function TemplateMarketplacePage() {
  const navigate = useNavigate();
  const [selectedProf, setSelectedProf] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = TEMPLATES.filter(t => {
    const matchQuery = t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
    const matchProf = selectedProf === 'All' || t.profession === selectedProf;
    return matchQuery && matchProf;
  });

  const handleUseTemplate = (template) => {
    toast.success(`Selected ${template.name}! Redirecting to Resume Builder...`);
    navigate(`/dashboard/builder/new?template=${template.id}`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-semibold mb-2">
          <Layout className="w-3.5 h-3.5" /> Profession-Specific Resume & CV Templates
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Template Marketplace</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Select ATS-optimized templates crafted specifically for your exact profession, from nursing and teaching to accounting and logistics.
        </p>
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search templates by profession or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-xs"
          />
        </div>

        <select
          value={selectedProf}
          onChange={(e) => setSelectedProf(e.target.value)}
          className="px-3 py-2 border rounded-lg text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
        >
          <option value="All">All Professions</option>
          <option value="Healthcare / Nursing">Healthcare / Nursing</option>
          <option value="Teacher / Educator">Teacher / Educator</option>
          <option value="Accountant / Finance">Accountant / Finance</option>
          <option value="Software Developer">Software Developer</option>
          <option value="NGO / Project Management">NGO / Project Management</option>
          <option value="Logistics / Driver">Logistics / Driver</option>
        </select>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((tpl) => (
          <div key={tpl.id} className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm flex flex-col justify-between hover:border-primary transition-all space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline" className="text-[10px] font-bold">
                  {tpl.profession}
                </Badge>
                <Badge className={`text-[10px] font-bold ${
                  tpl.tier === 'Premium' ? 'bg-amber-500 text-white' : tpl.tier === 'Pro' ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                }`}>
                  {tpl.tier}
                </Badge>
              </div>

              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{tpl.name}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1.5">{tpl.description}</p>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {tpl.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <Button onClick={() => handleUseTemplate(tpl)} className="w-full text-xs font-semibold gap-1.5">
              Use Template <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
