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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, Upload, Linkedin, FileText, CheckCircle, AlertCircle, Sparkles, Globe, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import GlobalApi from '@/../service/GlobalApi';
import { useUser } from '@clerk/react';
import { useNavigate } from 'react-router-dom';

export default function ResumeImportModal({ open, onOpenChange, onSuccess }) {
  const { user } = useUser();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('pdf-docx');
  const [pastedText, setPastedText] = useState('');
  const [linkedinText, setLinkedinText] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [linkedinImportMode, setLinkedinImportMode] = useState('url'); // 'url' | 'text'
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedResult, setParsedResult] = useState(null);

  // File upload handler for PDF/DOCX/TXT
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = async (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setPastedText(content);
        toast.success(`Loaded file content from ${file.name}`);
      }
    };

    if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      reader.readAsText(file);
    } else {
      // For PDF / DOCX, read text or notify user to paste extracted text
      reader.readAsText(file);
    }
  };

  const handleParseText = async (type) => {
    const textToProcess = type === 'linkedin' ? linkedinText : pastedText;

    if (!textToProcess || !textToProcess.trim()) {
      toast.error('Please upload a file or paste resume/profile text first.');
      return;
    }

    setLoading(true);
    setParsedResult(null);

    const endpoint = type === 'linkedin' ? '/api/ai/import-linkedin' : '/api/ai/import-resume';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: textToProcess,
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        setParsedResult(data.data);
        toast.success('Successfully structured profile with AI!');
      } else {
        throw new Error(data.error || 'Failed to parse resume content.');
      }
    } catch (err) {
      console.error('Import error:', err);
      toast.error(err.message || 'Failed to parse content.');
    } finally {
      setLoading(false);
    }
  };

  const handleFetchLinkedinUrl = async () => {
    if (!linkedinUrl || !linkedinUrl.trim()) {
      toast.error('Please enter a public LinkedIn profile URL.');
      return;
    }

    setLoading(true);
    setParsedResult(null);

    try {
      const res = await fetch('/api/ai/scrape-linkedin-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: linkedinUrl.trim(),
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        setParsedResult(data.data);
        toast.success('Successfully scraped and formatted LinkedIn profile details!');
      } else {
        throw new Error(data.error || 'Failed to fetch LinkedIn profile details.');
      }
    } catch (err) {
      console.error('LinkedIn fetch error:', err);
      toast.error(err.message || 'Failed to fetch LinkedIn career details from URL.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateResumeFromParsed = async () => {
    if (!parsedResult) return;

    setLoading(true);
    const userEmail = user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app';
    const userName = user?.fullName || 'Demo User';

    const newTitle = parsedResult.jobTitle
      ? `${parsedResult.firstName || ''} ${parsedResult.lastName || ''} — ${parsedResult.jobTitle}`
      : 'Imported Resume';

    try {
      const resp = await GlobalApi.CreateNewResume({
        data: {
          title: newTitle.trim(),
          userEmail,
          userName,
          ...parsedResult,
        },
      });

      const docId = resp?.data?.data?.documentId;
      toast.success('New resume created from import!');
      onOpenChange(false);
      if (onSuccess) onSuccess();
      if (docId) {
        navigate(`/dashboard/resume/${docId}/edit`);
      }
    } catch (err) {
      toast.error('Failed to save imported resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-indigo-600" /> Import Existing Resume or LinkedIn Profile
          </DialogTitle>
          <DialogDescription>
            Upload your existing PDF, DOCX, or TXT resume, or paste your LinkedIn exported text. Our Gemini AI will extract and structure your information into a clean new CV!
          </DialogDescription>
        </DialogHeader>

        {!parsedResult ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2 space-y-4">
            <TabsList className="grid grid-cols-2">
              <TabsTrigger value="pdf-docx" className="gap-2">
                <FileText className="h-4 w-4" /> PDF / DOCX / Text Upload
              </TabsTrigger>
              <TabsTrigger value="linkedin" className="gap-2">
                <Linkedin className="h-4 w-4 text-sky-600" /> LinkedIn Import
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pdf-docx" className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.doc,.rtf,.md"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Upload className="h-8 w-8 text-indigo-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {fileName ? `Selected: ${fileName}` : 'Click or Drag & Drop your Resume File'}
                </p>
                <p className="text-xs text-slate-500 mt-1">Supports PDF, DOCX, TXT, RTF files</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Or Paste Raw Resume Text
                </label>
                <Textarea
                  placeholder="Paste work experience, education, skills, and summary text directly..."
                  rows={6}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleParseText('resume')}
                  disabled={loading || !pastedText.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Extract & Structure Resume
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="linkedin" className="space-y-4">
              <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setLinkedinImportMode('url')}
                  className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
                    linkedinImportMode === 'url'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" /> Public Profile URL
                </button>
                <button
                  type="button"
                  onClick={() => setLinkedinImportMode('text')}
                  className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
                    linkedinImportMode === 'text'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" /> Paste Profile Text / Export
                </button>
              </div>

              {linkedinImportMode === 'url' ? (
                <div className="space-y-3">
                  <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 p-3.5 rounded-lg text-xs text-sky-800 dark:text-sky-200 flex items-start gap-2">
                    <Linkedin className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">LinkedIn Profile URL Importer</strong>
                      Provide a public LinkedIn profile URL (e.g. <code className="font-mono bg-sky-100 dark:bg-sky-900 px-1 py-0.5 rounded text-sky-900 dark:text-sky-100">https://linkedin.com/in/username</code>). Our AI will scrape and structure the user&#39;s career details into a formatted resume!
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Link2 className="h-3.5 w-3.5 text-sky-600" /> Public LinkedIn Profile URL
                    </label>
                    <div className="flex gap-2">
                      <Input
                        type="url"
                        placeholder="https://www.linkedin.com/in/alex-smith"
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleFetchLinkedinUrl}
                      disabled={loading || !linkedinUrl.trim()}
                      className="bg-sky-600 hover:bg-sky-700 text-white gap-2"
                    >
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      Fetch & Format Career Data
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 p-3.5 rounded-lg text-xs text-sky-800 dark:text-sky-200 flex items-start gap-2">
                    <Linkedin className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">Paste Profile Text / PDF Export</strong>
                      Copy your LinkedIn Profile text or export to PDF (&quot;More&quot; &rarr; &quot;Save to PDF&quot;) and paste the text content here.
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Paste LinkedIn Export / Profile Text
                    </label>
                    <Textarea
                      placeholder="Paste your LinkedIn Profile 'About', 'Experience', 'Education', and 'Skills' sections here..."
                      rows={7}
                      value={linkedinText}
                      onChange={(e) => setLinkedinText(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleParseText('linkedin')}
                      disabled={loading || !linkedinText.trim()}
                      className="bg-sky-600 hover:bg-sky-700 text-white gap-2"
                    >
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      Import LinkedIn Data
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        ) : (
          /* Preview extracted data */
          <div className="space-y-4 py-2">
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 rounded-lg flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200">
              <span className="flex items-center gap-2 font-semibold">
                <CheckCircle className="h-4 w-4 text-emerald-600" /> Resume structured successfully!
              </span>
              <Button variant="ghost" size="xs" onClick={() => setParsedResult(null)} className="h-6 text-xs">
                Re-parse / Start Over
              </Button>
            </div>

            <div className="border rounded-xl p-4 bg-slate-50 dark:bg-slate-900 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 font-medium">Name:</span>{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {parsedResult.firstName} {parsedResult.lastName}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Job Title:</span>{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{parsedResult.jobTitle}</strong>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Email:</span> {parsedResult.email || 'N/A'}
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Phone:</span> {parsedResult.phone || 'N/A'}
                </div>
              </div>

              {parsedResult.summery && (
                <div>
                  <span className="text-slate-400 font-medium block mb-1">Summary:</span>
                  <p className="text-slate-700 dark:text-slate-300 italic bg-white dark:bg-slate-800 p-2.5 rounded border">
                    &quot;{parsedResult.summery}&quot;
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Work Experience ({parsedResult.experience?.length || 0})
                  </span>
                  <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                    {parsedResult.experience?.slice(0, 3).map((exp, idx) => (
                      <li key={idx} className="truncate">
                        {exp.title} at {exp.companyName || 'Company'}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Skills ({parsedResult.skills?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {parsedResult.skills?.slice(0, 6).map((s, idx) => (
                      <span key={idx} className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded text-[10px]">
                        {typeof s === 'string' ? s : s.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setParsedResult(null)}>
                Back
              </Button>
              <Button size="sm" onClick={handleCreateResumeFromParsed} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Save & Open Resume Editor
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
