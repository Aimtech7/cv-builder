import React, { useState } from 'react';
import { 
  FileText, Sparkles, Copy, Check, Download, Send, RefreshCw, FolderKanban 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const DOC_TYPES = [
  'Cover Letter',
  'Reference Sheet',
  'Recommendation Request Letter',
  'Motivation Letter',
  'Statement of Purpose (SOP)',
  'Letter of Interest',
  'Post-Interview Thank You Letter',
  'Interview Follow-Up Letter',
  'Resignation Letter',
  'Promotion / Raise Request',
  'Leave Application Letter',
  'Executive Professional Biography',
];

export default function DocumentCenterPage() {
  const [selectedDoc, setSelectedDoc] = useState(DOC_TYPES[0]);
  const [yourName, setYourName] = useState('');
  const [recipient, setRecipient] = useState('');
  const [keyDetails, setKeyDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [outputContent, setOutputContent] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (!yourName || !keyDetails) {
      toast.error('Please enter your name and key document details.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const generated = `[${selectedDoc.toUpperCase()}]\n\nDate: ${new Date().toLocaleDateString()}\nFrom: ${yourName}\nTo: ${recipient || 'Hiring Manager / Director'}\n\nDear ${recipient || 'Hiring Manager'},\n\nRe: ${selectedDoc}\n\nI am writing to formally present this ${selectedDoc.toLowerCase()}. Based on my professional record and background:\n${keyDetails}\n\nI welcome the opportunity to discuss this further at your earliest convenience.\n\nWarm regards,\n\n${yourName}`;
      setOutputContent(generated);
      setLoading(false);
      toast.success(`${selectedDoc} generated!`);
    }, 800);
  };

  const copyText = () => {
    navigator.clipboard.writeText(outputContent);
    setCopied(true);
    toast.success('Document copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
          <FolderKanban className="w-3.5 h-3.5" /> All-In-One Career Document Hub
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">AI Document Center</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Generate 12+ essential career & workplace documents instantly using your verified information.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Document Type</label>
            <select
              value={selectedDoc}
              onChange={(e) => setSelectedDoc(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              {DOC_TYPES.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Your Name</label>
            <Input
              placeholder="e.g. John Doe"
              value={yourName}
              onChange={(e) => setYourName(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Recipient Name / Company</label>
            <Input
              placeholder="e.g. Dr. Sarah Kimani / Safaricom HR"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Key Context & Particulars</label>
            <Textarea
              rows={3}
              placeholder="e.g. Requesting promotion to Senior Accountant after leading the Q3 audit successfully..."
              value={keyDetails}
              onChange={(e) => setKeyDetails(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <Button onClick={handleGenerate} disabled={loading} className="w-full text-xs font-semibold">
          {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate Document
        </Button>
      </div>

      {outputContent && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{selectedDoc} Preview</h3>
            <Button size="xs" variant="outline" onClick={copyText}>
              {copied ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
              {copied ? 'Copied' : 'Copy Text'}
            </Button>
          </div>
          <pre className="text-xs text-slate-700 dark:text-slate-300 font-sans leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border">
            {outputContent}
          </pre>
        </div>
      )}
    </div>
  );
}
