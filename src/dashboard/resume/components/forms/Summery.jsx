import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { Brain, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { AIChatSession } from '../../../../../service/AIModal';

const promptText =
  'Job Title: {jobTitle} , Depends on job title give me list of summery for 3 experience level, Mid Level and Freasher level in 3 -4 lines in array format, With summery and experience_level Field in JSON Format';

function Summery({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [summery, setSummery] = useState(resumeInfo?.summery || '');
  const [loading, setLoading] = useState(false);
  const params = useParams();
  const [aiGeneratedSummeryList, setAiGenerateSummeryList] = useState(null);

  useEffect(() => {
    if (resumeInfo?.summery !== undefined && summery === '') {
      setSummery(resumeInfo.summery);
    }
  }, [resumeInfo?.summery]);

  const handleSummeryChange = (e) => {
    const val = e.target.value;
    setSummery(val);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      summery: val,
    }));

    if (onAutosave) {
      onAutosave({ summery: val });
    }
  };

  const GenerateSummeryFromAI = async () => {
    setLoading(true);
    const PROMPT = promptText.replace('{jobTitle}', resumeInfo?.jobTitle || 'Software Developer');
    try {
      const result = await AIChatSession.sendMessage(PROMPT);
      const rawText = result.response.text();
      let parsed = [];
      try {
        parsed = JSON.parse(rawText);
      } catch (e) {
        console.error('Failed to parse JSON text from AI response', e);
      }
      setAiGenerateSummeryList(parsed);
      toast.success('AI summary ideas generated!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate summary suggestions');
    } finally {
      setLoading(false);
    }
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    const data = {
      data: {
        summery: summery,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Summary saved successfully!');
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to save summary.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Professional Summary</h2>
          <p className="text-xs text-slate-500">Craft a high-impact overview of your skills and career highlights</p>
        </div>
        <Button
          variant="outline"
          onClick={GenerateSummeryFromAI}
          type="button"
          size="sm"
          className="border-primary text-primary flex gap-2"
          disabled={loading}
        >
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
          AI Suggestions
        </Button>
      </div>

      <form onSubmit={onSave} className="space-y-3">
        <Textarea
          className="min-h-[140px] text-sm leading-relaxed"
          placeholder="e.g. Experienced Full Stack Engineer with 5+ years building scalable web applications and cloud APIs..."
          required
          value={summery}
          onChange={handleSummeryChange}
        />

        <div className="flex justify-between items-center text-xs text-slate-500">
          <span>{summery.length} characters</span>
          <Button type="submit" disabled={loading} size="sm">
            {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Summary'}
          </Button>
        </div>
      </form>

      {aiGeneratedSummeryList && aiGeneratedSummeryList.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">AI Summary Options</h3>
          {aiGeneratedSummeryList.map((item, index) => {
            const text = item?.summary || item?.summery;
            return (
              <div
                key={index}
                onClick={() => {
                  setSummery(text);
                  setResumeInfo((prev) => ({ ...prev, summery: text }));
                  if (onAutosave) onAutosave({ summery: text });
                  toast.success('Summary option applied!');
                }}
                className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-primary cursor-pointer transition-colors space-y-1 bg-slate-50/50 dark:bg-slate-800/50"
              >
                <div className="text-xs font-bold text-primary capitalize">
                  Level: {item?.experience_level || 'Mid Level'}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{text}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Summery;
