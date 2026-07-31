import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FileText, Loader2, Sparkles, Copy, Check, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useUser } from '@clerk/react';

const DOC_TYPES = [
  { value: 'follow_up', label: 'Application / Interview Follow-Up Email' },
  { value: 'thank_you', label: 'Post-Interview Thank You Email' },
  { value: 'networking', label: 'Cold Networking / Outreach Message' },
  { value: 'negotiation', label: 'Salary & Offer Counter-Proposal Email' },
  { value: 'resignation', label: 'Formal Resignation Letter' },
];

export default function CareerDocumentModal({ open, onOpenChange }) {
  const { user } = useUser();

  const [docType, setDocType] = useState('follow_up');
  const [targetCompany, setTargetCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [userContext, setUserContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultDoc, setResultDoc] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);

    try {
      const res = await fetch('/api/ai/generate-career-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docType,
          targetCompany: targetCompany.trim(),
          jobTitle: jobTitle.trim(),
          recipientName: recipientName.trim(),
          userContext: userContext.trim(),
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        setResultDoc(data.data);
        toast.success('Generated document with AI!');
      } else {
        throw new Error(data.error || 'Failed to generate document.');
      }
    } catch (err) {
      console.error('Doc gen error:', err);
      toast.error(err.message || 'Failed to generate document.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!resultDoc) return;
    const fullText = `${resultDoc.subject ? `Subject: ${resultDoc.subject}\n\n` : ''}${resultDoc.content}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success('Copied document to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!resultDoc) return;
    const fullText = `${resultDoc.subject ? `Subject: ${resultDoc.subject}\n\n` : ''}${resultDoc.content}`;
    const blob = new Blob([fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docType}_document.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <FileText className="h-5 w-5 text-indigo-600" /> AI Career Communication Generators
          </DialogTitle>
          <DialogDescription>
            Generate professional follow-up emails, thank you notes, counter-proposals, or resignation letters in seconds.
          </DialogDescription>
        </DialogHeader>

        {!resultDoc ? (
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Document / Communication Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full h-9 px-3 rounded-md border text-xs bg-background text-foreground"
              >
                {DOC_TYPES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Target Company</label>
                <Input placeholder="e.g. Acme Corp" value={targetCompany} onChange={(e) => setTargetCompany(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Target Job Title</label>
                <Input placeholder="e.g. Senior Frontend Engineer" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Recipient Name / Title</label>
              <Input placeholder="e.g. Sarah Jenkins (Lead Hiring Manager)" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Additional Context / Personal Details</label>
              <Textarea
                rows={3}
                placeholder="e.g. Discussed microservices architecture in Tuesday interview; want to emphasize willingness to start in 2 weeks..."
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleGenerate} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate Document
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-3 py-1">
            {resultDoc.subject && (
              <div className="border p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs">
                <strong className="text-slate-500 font-semibold block mb-0.5">Subject:</strong>
                <span className="font-bold text-slate-800 dark:text-slate-200">{resultDoc.subject}</span>
              </div>
            )}

            <div className="border p-3.5 rounded-xl bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">
              {resultDoc.content}
            </div>

            {resultDoc.keyTips && resultDoc.keyTips.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-2.5 rounded-lg text-xs text-amber-900 dark:text-amber-200">
                <strong className="block font-semibold mb-1">Sending Advice:</strong>
                <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                  {resultDoc.keyTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <DialogFooter className="gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setResultDoc(null)}>
                Edit & Re-generate
              </Button>
              <Button size="sm" variant="outline" onClick={handleCopy} className="gap-1 text-xs">
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />} Copy
              </Button>
              <Button size="sm" onClick={handleDownload} className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1 text-xs">
                <Download className="h-4 w-4" /> Download .TXT
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
