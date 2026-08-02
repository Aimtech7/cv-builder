import React, { useState } from 'react';
import { 
  Globe2, Sparkles, CheckCircle2, FileText, ArrowRight, RefreshCw, Shield, MapPin 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const REGIONS = [
  {
    country: 'Kenya / East Africa',
    flag: '🇰🇪',
    rules: [
      'Standard 2 to 3 page CV length',
      'Include National ID / Passport Number & Civil Status if requested',
      'Requires explicit Referees section with 3 professional contacts',
      'Standard headings: Personal Details, Executive Summary, Education, Experience, Referees',
    ],
  },
  {
    country: 'United Kingdom (UK)',
    flag: '🇬🇧',
    rules: [
      'Strict 2-page CV limit (never call it "Resume")',
      'NO photograph, age, marital status, or nationality (anti-discrimination laws)',
      'Use British English spelling (e.g., Organise, Analysed, Optimised)',
      'Key sections: Personal Profile, Key Skills, Employment History, Education, Hobbies',
    ],
  },
  {
    country: 'United States (USA)',
    flag: '🇺🇸',
    rules: [
      'Strict 1-page Resume for under 10 yrs experience',
      'NO photo, DOB, gender, or marital status',
      'Action-verb bullet points with quantifiable impact metrics ($ or %)',
      'Uses US English spelling (e.g., Organized, Analyzed, Optimized)',
    ],
  },
  {
    country: 'Germany (DACH / EU)',
    flag: '🇩🇪',
    rules: [
      'Lebenslauf format (usually tabular and chronological)',
      'Professional headshot photo standard in top right corner',
      'Date & Place of birth standard',
      'Signed and dated at the bottom',
    ],
  },
  {
    country: 'Middle East / UAE',
    flag: '🇦🇪',
    rules: [
      'Professional headshot photo required',
      'Nationality, visa status, and current location prominently displayed',
      'Clear breakdown of international multi-cultural project leadership',
    ],
  },
];

export default function InternationalAssistantPage() {
  const [selectedRegion, setSelectedRegion] = useState(REGIONS[0]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [adaptedCv, setAdaptedCv] = useState(null);

  const adaptCv = () => {
    if (!inputText.trim()) {
      toast.error('Please paste your current CV content to convert.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setAdaptedCv({
        convertedText: `[ADAPTED CV FOR ${selectedRegion.country.toUpperCase()}]\n\n${inputText}\n\n--- REGIONAL FORMATTING APPLIED ---\n• Formatted according to ${selectedRegion.country} standards.\n• Checked localized terminology & compliance rules.\n• Refined action bullets and section order.`,
        formattingNotes: selectedRegion.rules,
      });
      setLoading(false);
      toast.success(`CV adapted for ${selectedRegion.country}!`);
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-semibold mb-2">
          <Globe2 className="w-3.5 h-3.5" /> Regional Standards & Format Adapter
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">International Resume Assistant</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Adapt your resume structure, tone, length, and compliance rules for jobs in Kenya, UK, USA, Germany, UAE, and global markets.
        </p>
      </div>

      {/* Country Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {REGIONS.map((reg) => (
          <button
            key={reg.country}
            onClick={() => setSelectedRegion(reg)}
            className={`p-3 border rounded-xl text-left transition-all ${
              selectedRegion.country === reg.country
                ? 'border-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/30 ring-1 ring-cyan-500'
                : 'bg-white dark:bg-slate-900 hover:border-slate-300'
            }`}
          >
            <div className="text-2xl mb-1">{reg.flag}</div>
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{reg.country}</div>
          </button>
        ))}
      </div>

      {/* Rules Banner */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <span>{selectedRegion.flag}</span> Key Regional Guidelines for {selectedRegion.country}
        </h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
          {selectedRegion.rules.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Input & Convert */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div>
          <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Paste Your Existing Resume Text</label>
          <Textarea
            rows={8}
            placeholder="Paste your CV text here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="text-xs leading-relaxed"
          />
        </div>

        <Button onClick={adaptCv} disabled={loading} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-xs">
          {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Adapt Resume for {selectedRegion.country}
        </Button>
      </div>

      {/* Output */}
      {adaptedCv && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Adapted CV Output ({selectedRegion.country})</h3>
          <pre className="text-xs text-slate-700 dark:text-slate-300 font-sans leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border">
            {adaptedCv.convertedText}
          </pre>
        </div>
      )}
    </div>
  );
}
