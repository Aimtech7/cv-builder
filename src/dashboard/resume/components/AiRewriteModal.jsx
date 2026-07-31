import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, Check, Copy, ArrowRight, Wand2 } from 'lucide-react';
import { AiApi } from '@/service/AiApi';
import { toast } from 'sonner';

export default function AiRewriteModal({
  currentText = '',
  onApply,
  jobTitle = '',
  company = '',
  buttonText = 'AI Rewrite',
  buttonSize = 'sm',
  variant = 'outline',
  className = '',
  isHtml = false,
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState('impact');
  const [suggestions, setSuggestions] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [contextJobTitle, setContextJobTitle] = useState(jobTitle);
  const [contextCompany, setContextCompany] = useState(company);

  const handleGenerate = async () => {
    if (!currentText || !currentText.trim()) {
      toast.error('Please enter some text in the description field first before rewriting.');
      return;
    }

    setLoading(true);
    try {
      // Strip HTML tags for clean AI prompt if needed
      const cleanInput = currentText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      
      const result = await AiApi.rewriteBullet(
        cleanInput || currentText,
        selectedStyle,
        contextJobTitle,
        contextCompany
      );

      if (result && Array.isArray(result.suggestions)) {
        setSuggestions(result.suggestions);
        toast.success('Generated 3 professional AI rewrites!');
      } else {
        toast.error('Could not parse AI response. Please try again.');
      }
    } catch (err) {
      console.error('Error generating AI rewrites:', err);
      toast.error(err?.message || 'Failed to generate AI rewrites. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplySuggestion = (suggestion) => {
    const textToApply = isHtml ? (suggestion.html || `<ul><li>${suggestion.text}</li></ul>`) : suggestion.text;
    if (onApply) {
      onApply(textToApply);
    }
    toast.success('Applied AI rewrite to description!');
    setOpen(false);
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied rewrite to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={variant}
          size={buttonSize}
          className={`flex items-center gap-1.5 border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 font-medium ${className}`}
        >
          <Sparkles className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400 animate-pulse" />
          <span>{buttonText}</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300">
              <Wand2 className="h-5 w-5" />
            </div>
            AI Bullet & Description Rewriter
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
            Powered by Gemini AI. Transform your draft into high-impact, professional resume bullet points with action verbs and quantifiable placeholders.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-2">
          {/* Current Text Preview */}
          <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Current Text Draft
            </label>
            <div className="text-xs text-slate-700 dark:text-slate-300 line-clamp-3 font-mono bg-white dark:bg-slate-950 p-2 rounded border border-slate-200 dark:border-slate-800">
              {currentText ? (
                currentText.replace(/<[^>]*>/g, ' ')
              ) : (
                <span className="italic text-slate-400">No text entered yet. Type something in the box first!</span>
              )}
            </div>
          </div>

          {/* Tone & Style Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Phrasing Focus
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedStyle('impact')}
                className={`p-2.5 rounded-lg border text-xs font-medium transition-all text-left flex flex-col gap-0.5 cursor-pointer ${
                  selectedStyle === 'impact'
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="font-semibold flex items-center gap-1">⚡ Impact & Metrics</span>
                <span className="text-[10px] opacity-75">Action verbs + metric placeholders ([X%])</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedStyle('executive')}
                className={`p-2.5 rounded-lg border text-xs font-medium transition-all text-left flex flex-col gap-0.5 cursor-pointer ${
                  selectedStyle === 'executive'
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="font-semibold flex items-center gap-1">👔 Executive & Leadership</span>
                <span className="text-[10px] opacity-75">High-level ownership & strategic terminology</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedStyle('concise')}
                className={`p-2.5 rounded-lg border text-xs font-medium transition-all text-left flex flex-col gap-0.5 cursor-pointer ${
                  selectedStyle === 'concise'
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="font-semibold flex items-center gap-1">🎯 Concise & ATS-Direct</span>
                <span className="text-[10px] opacity-75">Punchy, crisp bullet points for ATS scanners</span>
              </button>
            </div>
          </div>

          {/* Action trigger button */}
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !currentText.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating AI Rewrites...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {suggestions ? 'Regenerate Rewrites' : 'Generate AI Suggestions'}
                </>
              )}
            </Button>
          </div>

          {/* AI Suggestions Results */}
          {suggestions && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Wand2 className="h-3.5 w-3.5 text-purple-500" /> Choose Your Preferred Rewrite
              </h3>

              <div className="space-y-3">
                {suggestions.map((sugg, idx) => (
                  <div
                    key={sugg.id || idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-purple-300 dark:hover:border-purple-700 transition-all shadow-xs space-y-2 group"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                        {sugg.styleLabel || `Option ${idx + 1}`}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => handleCopy(sugg.id || idx, sugg.text)}
                          className="h-7 px-2 text-[11px] text-slate-500 hover:text-slate-800"
                        >
                          {copiedId === (sugg.id || idx) ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span className="ml-1">{copiedId === (sugg.id || idx) ? 'Copied' : 'Copy'}</span>
                        </Button>

                        <Button
                          type="button"
                          size="xs"
                          onClick={() => handleApplySuggestion(sugg)}
                          className="h-7 px-3 text-xs bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-1 cursor-pointer"
                        >
                          <span>Apply to Field</span>
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <div
                      className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans prose prose-sm dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{
                        __html: sugg.html || `<p>${sugg.text}</p>`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
