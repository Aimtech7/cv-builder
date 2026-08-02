import React, { useState } from 'react';
import { 
  Building2, MapPin, Users, Briefcase, Sparkles, Search, MessageSquare, CheckCircle2 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const COMPANY_PROFILES = [
  {
    name: 'Safaricom PLC',
    industry: 'Telecommunications & Fintech (M-PESA)',
    headquarters: 'Nairobi, Kenya',
    employees: '6,000+ Employees',
    culture: 'Agile, customer-obsessed, high innovation index, performance-driven compensation.',
    interviewAdvice: [
      'Emphasize problem-solving for scale (millions of daily transactions).',
      'Demonstrate familiarity with digital transformation and customer-centric design.',
      'Be prepared for behavioral questions evaluating core company values.',
    ],
  },
  {
    name: 'Aga Khan University Hospital',
    industry: 'Healthcare & Tertiary Medical Education',
    headquarters: 'Nairobi, Kenya',
    employees: '3,500+ Employees',
    culture: 'Clinical excellence, patient safety first, continuous medical education (CME).',
    interviewAdvice: [
      'Highlight compliance with international JCI healthcare standards.',
      'Detail past experience in critical care, triage efficiency, and teamwork.',
      'Focus on empathetic patient communication and record accuracy.',
    ],
  },
  {
    name: 'PwC Kenya (PricewaterhouseCoopers)',
    industry: 'Professional Services & Financial Auditing',
    headquarters: 'Nairobi, Kenya',
    employees: '1,200+ Employees',
    culture: 'Rigorous professional ethics, continuous professional development, meritocratic advancement.',
    interviewAdvice: [
      'Master current IFRS accounting standards and tax policy updates.',
      'Demonstrate analytical rigor during technical auditing case studies.',
      'Show active progress in CPA(K) or ACCA professional exams.',
    ],
  },
  {
    name: 'Teachers Service Commission (TSC)',
    industry: 'Public Sector & Education Management',
    headquarters: 'Nairobi, Kenya',
    employees: '340,000+ Teachers',
    culture: 'Public service excellence, standardized curriculum adherence, nationwide impact.',
    interviewAdvice: [
      'Ensure TSC registration numbers and credentials are in order.',
      'Prepare to discuss modern STEM pedagogical methods and classroom control.',
      'Demonstrate knowledge of CBC curriculum requirements and student mentorship.',
    ],
  },
];

export default function CompanyInsightsPage() {
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(COMPANY_PROFILES[0]);

  const filtered = COMPANY_PROFILES.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.industry.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-2">
          <Building2 className="w-3.5 h-3.5" /> Employer Intelligence & Culture Profiles
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Company Insights</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Explore employer profiles, hiring cultures, and practical interview advice for leading organizations.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search company or industry (e.g. Safaricom, Aga Khan, PwC, TSC)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 text-xs"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          {filtered.map((comp) => {
            const isSelected = selectedCompany.name === comp.name;
            return (
              <div
                key={comp.name}
                onClick={() => setSelectedCompany(comp)}
                className={`p-4 border rounded-xl bg-white dark:bg-slate-900 cursor-pointer transition-all ${
                  isSelected ? 'border-primary ring-1 ring-primary shadow-sm' : 'hover:border-slate-300'
                }`}
              >
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{comp.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{comp.industry}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-2">
                  <MapPin className="w-3 h-3" /> {comp.headquarters}
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          {selectedCompany && (
            <div className="bg-white dark:bg-slate-900 border rounded-xl p-6 shadow-sm space-y-5">
              <div className="border-b pb-4">
                <Badge variant="outline" className="text-[10px] uppercase font-bold text-primary mb-1">
                  {selectedCompany.industry}
                </Badge>
                <h2 className="text-xl font-bold">{selectedCompany.name}</h2>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {selectedCompany.headquarters}</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {selectedCompany.employees}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 mb-1">Hiring Culture & Environment</h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border">
                  {selectedCompany.culture}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Tailored Interview Advice</h4>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {selectedCompany.interviewAdvice.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
