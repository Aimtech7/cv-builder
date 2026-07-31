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
import { Languages, Loader2, Sparkles, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import GlobalApi from '@/../service/GlobalApi';
import { useUser } from '@clerk/react';
import { useNavigate } from 'react-router-dom';

const LANGUAGES = [
  { code: 'Spanish', label: 'Spanish (Español)' },
  { code: 'French', label: 'French (Français)' },
  { code: 'German', label: 'German (Deutsch)' },
  { code: 'Portuguese', label: 'Portuguese (Português)' },
  { code: 'Italian', label: 'Italian (Italiano)' },
  { code: 'Chinese (Simplified)', label: 'Chinese (Simplified / 中文)' },
  { code: 'Japanese', label: 'Japanese (日本語)' },
  { code: 'Arabic', label: 'Arabic (العربية)' },
  { code: 'Hindi', label: 'Hindi (हिन्दी)' },
  { code: 'Dutch', label: 'Dutch (Nederlands)' },
];

export default function TranslateResumeModal({ open, onOpenChange, resume }) {
  if (!resume) return null;

  const { user } = useUser();
  const navigate = useNavigate();

  const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    setLoading(true);

    try {
      const res = await fetch('/api/ai/translate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: resume,
          targetLanguage: selectedLanguage,
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        const translatedObj = data.data;

        // Save as a new translated resume copy
        const userEmail = user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app';
        const userName = user?.fullName || 'Demo User';

        const createResp = await GlobalApi.CreateNewResume({
          data: {
            ...resume,
            ...translatedObj,
            title: `${resume.title || 'CV'} (${selectedLanguage})`,
            userEmail,
            userName,
          },
        });

        const docId = createResp?.data?.data?.documentId;
        toast.success(`Created translated resume copy in ${selectedLanguage}!`);
        onOpenChange(false);

        if (docId) {
          navigate(`/dashboard/resume/${docId}/edit`);
        }
      } else {
        throw new Error(data.error || 'Failed to translate resume.');
      }
    } catch (err) {
      console.error('Translation error:', err);
      toast.error(err.message || 'Failed to translate resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Languages className="h-5 w-5 text-indigo-600" /> Multilingual Resume Translator
          </DialogTitle>
          <DialogDescription>
            Translate <strong>"{resume.title}"</strong> into another language with AI while preserving proper names, dates, and formatting.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Target Language</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full h-9 px-3 rounded-md border text-xs bg-background text-foreground"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border p-3 rounded-lg text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <strong className="text-slate-800 dark:text-slate-200 block font-semibold">How translation works:</strong>
            <p>• Creates a separate translated copy in your dashboard.</p>
            <p>• Preserves proper names (companies, universities, tools) in original language.</p>
            <p>• Keeps original bullet formatting, dates, and contact info intact.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleTranslate} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Translate & Create Resume
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
