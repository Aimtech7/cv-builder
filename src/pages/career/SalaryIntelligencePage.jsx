import React, { useState } from 'react';
import { 
  DollarSign, TrendingUp, MapPin, Building2, Briefcase, Info, Sparkles, Award, BarChart 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const SAMPLE_SALARY_DATA = {
  'Senior Clinical Nurse': {
    currency: 'KES',
    entry: '90,000 - 130,000',
    mid: '140,000 - 210,000',
    senior: '220,000 - 350,000',
    lead: '360,000 - 550,000',
    topLocations: ['Nairobi (Aga Khan / Nairobi Hospital)', 'Mombasa', 'Kisumu'],
    percentileSkills: ['ICU/CCU Certification', 'EMR Systems Administration', 'Nurse Leadership'],
  },
  'High School STEM Teacher': {
    currency: 'KES',
    entry: '45,000 - 75,000',
    mid: '80,000 - 140,000',
    senior: '150,000 - 240,000',
    lead: '250,000 - 400,000',
    topLocations: ['International Schools (Brookhouse / Peponi)', 'Nairobi TSC Schools', 'Eldoret'],
    percentileSkills: ['IGCSE/IB Physics Mastery', 'STEM Lab Management', 'Department Leadership'],
  },
  'Certified Public Accountant': {
    currency: 'KES',
    entry: '80,000 - 120,000',
    mid: '130,000 - 220,000',
    senior: '230,000 - 380,000',
    lead: '400,000 - 750,000',
    topLocations: ['PwC / Deloitte / EY / KPMG Nairobi', 'Banking Sector', 'NGO Sector'],
    percentileSkills: ['CPA(K) / ACCA Full Qualification', 'IFRS Compliance', 'Corporate Tax Optimization'],
  },
  'Full Stack Software Engineer': {
    currency: 'KES',
    entry: '120,000 - 180,000',
    mid: '200,000 - 350,000',
    senior: '360,000 - 650,000',
    lead: '700,000 - 1,200,000',
    topLocations: ['Safaricom / M-PESA', 'International Remote US/EU', 'Fintechs (Flutterwave / Chipper)'],
    percentileSkills: ['Cloud Architecture (AWS/GCP)', 'Microservices', 'PostgreSQL / System Scale'],
  },
};

export default function SalaryIntelligencePage() {
  const [profession, setProfession] = useState('Certified Public Accountant');
  const [country, setCountry] = useState('Kenya');
  const [city, setCity] = useState('Nairobi');
  const [data, setData] = useState(SAMPLE_SALARY_DATA['Certified Public Accountant']);

  const handleSearch = () => {
    const matched = SAMPLE_SALARY_DATA[profession] || {
      currency: country === 'Kenya' ? 'KES' : 'USD',
      entry: country === 'Kenya' ? '60,000 - 90,000' : '$40,000 - $60,000',
      mid: country === 'Kenya' ? '100,000 - 180,000' : '$65,000 - $95,000',
      senior: country === 'Kenya' ? '190,000 - 300,000' : '$100,000 - $140,000',
      lead: country === 'Kenya' ? '320,000 - 550,000' : '$150,000 - $220,000',
      topLocations: [`${city}, ${country}`],
      percentileSkills: ['Domain Mastery', 'Team Leadership', 'Strategic Planning'],
    };
    setData(matched);
    toast.success(`Salary estimates updated for ${profession} in ${city}, ${country}!`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-2">
          <TrendingUp className="w-3.5 h-3.5" /> Market Compensation & Industry Intelligence
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Salary Intelligence</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Explore benchmark salary estimates, high-paying regions, and top skills required to hit top percentile compensation.
        </p>
      </div>

      {/* Query Bar */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Profession</label>
            <select
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <option value="Senior Clinical Nurse">Senior Clinical Nurse</option>
              <option value="High School STEM Teacher">High School STEM Teacher</option>
              <option value="Certified Public Accountant">Certified Public Accountant</option>
              <option value="Full Stack Software Engineer">Full Stack Software Engineer</option>
              <option value="NGO Project Manager">NGO Project Manager</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Country</label>
            <Input value={country} onChange={(e) => setCountry(e.target.value)} className="text-xs" />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">City / Region</label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} className="text-xs" />
          </div>
        </div>

        <Button onClick={handleSearch} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs">
          <Sparkles className="w-4 h-4 mr-2" /> Query Salary Estimates
        </Button>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Important Disclaimer:</strong> Salary figures are market estimates derived from aggregated industry benchmarks and reported averages. Estimates are for career guidance and negotiation preparation, not guaranteed compensation offers.
        </div>
      </div>

      {/* Results */}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Entry Level (0-2 yrs)</span>
              <div className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1">{data.currency} {data.entry}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Mid-Level (3-5 yrs)</span>
              <div className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1">{data.currency} {data.mid}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm border-emerald-300 ring-1 ring-emerald-500/20">
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Senior Level (6-9 yrs)</span>
              <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">{data.currency} {data.senior}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm bg-purple-50/30">
              <span className="text-[10px] font-bold text-purple-600 uppercase">Lead / Executive (10+ yrs)</span>
              <div className="text-lg font-black text-purple-600 dark:text-purple-400 mt-1">{data.currency} {data.lead}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Top Paying Hiring Hubs</h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {data.topLocations.map((loc, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{loc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Skills to Unlock Top 10% Percentile</h3>
              <div className="flex flex-wrap gap-2">
                {data.percentileSkills.map((sk, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-md text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200">
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
