import React, { useState } from 'react';
import { 
  FileText, Sparkles, Copy, Check, Download, ShieldCheck, RefreshCw, Send 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const DOC_TYPES = [
  'Statement of Purpose (SOP)',
  'Visa Support / Motivation Letter',
  'Personal Statement',
  'Academic Scholarship Letter',
  'Employment Confirmation Request',
  'Professional Reference Request',
];

export default function ImmigrationDocsPage() {
  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [fullName, setFullName] = useState('');
  const [targetCountry, setTargetCountry] = useState('Germany / Canada / UK / USA');
  const [purposeDetails, setPurposeDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (!fullName || !purposeDetails) {
      toast.error('Please enter your full name and background/purpose details.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const doc = `[OFFICIAL ${docType.toUpperCase()}]\n\nDate: ${new Date().toLocaleDateString()}\nTo: The Immigration & Admissions Committee / Consular Officer\nDestination Country: ${targetCountry}\n\nRE: ${docType} for ${fullName}\n\nDear Committee Chair / Consular Officer,\n\nI am writing to formally submit my ${docType} regarding my professional and educational background. My background includes:\n${purposeDetails}\n\nI am fully committed to adhering to all legal, institutional, and visa compliance requirements during my stay in ${targetCountry}. My goal is to gain advanced expertise, contribute meaningfully to the institution, and maintain full compliance with all regulations.\n\nThank you for considering my application.\n\nSincerely,\n${fullName}`;
      setGeneratedDoc(doc);
      setLoading(false);
      toast.success(`${docType} generated successfully!`);
    }, 900);
  };

  const copyDoc = () => {
    navigator.clipboard.writeText(generatedDoc);
    setCopied(true);
    toast.success('Document copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" /> Verified Document & Immigration Assistant
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Visa & Immigration Documents</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Generate Statements of Purpose, Motivation Letters, Scholarship Applications, and Visa Support Documents based strictly on your verified information.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Document Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              {DOC_TYPES.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Your Full Name</label>
            <Input
              placeholder="e.g. Jane Wanjiku Mwangi"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Target Country / Institution</label>
            <Input
              placeholder="e.g. Canada, High Commission of Kenya, University of Manchester"
              value={targetCountry}
              onChange={(e) => setTargetCountry(e.target.value)}
              className="text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Your Verified Key Details & Background</label>
            <Textarea
              rows={3}
              placeholder="e.g. Registered Nurse with 5 years experience at Kenyatta National Hospital, applying for Masters in Public Health..."
              value={purposeDetails}
              onChange={(e) => setPurposeDetails(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <Button onClick={handleGenerate} disabled={loading} className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs">
          {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate Verified Document
        </Button>
      </div>

      {generatedDoc && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{docType} Preview</h3>
            <Button size="xs" variant="outline" onClick={copyDoc}>
              {copied ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
              {copied ? 'Copied' : 'Copy Document'}
            </Button>
          </div>
          <pre className="text-xs text-slate-700 dark:text-slate-300 font-sans leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border">
            {generatedDoc}
          </pre>
        </div>
      )}
    </div>
  );
}
