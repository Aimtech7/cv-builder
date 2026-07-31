import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import FormSection from '../../components/FormSection';
import ResumePreview from '../../components/ResumePreview';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import GlobalApi from '../../../../../service/GlobalApi';
import { calculateResumeCompletion } from '@/lib/resumeModel';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';

function EditResume() {
  const { resumeId } = useParams();
  const [resumeInfo, setResumeInfo] = useState();

  useEffect(() => {
    GetResumeInfo();
  }, [resumeId]);

  const GetResumeInfo = () => {
    GlobalApi.GetResumeById(resumeId).then((resp) => {
      setResumeInfo(resp.data.data);
    });
  };

  const completion = calculateResumeCompletion(resumeInfo);

  return (
    <ResumeInfoContext.Provider value={{ resumeInfo, setResumeInfo }}>
      <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 p-4 sm:p-6 md:p-8 space-y-6">
        {/* Editor Top Bar */}
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs"
              style={{ backgroundColor: resumeInfo?.themeColor || '#9f5bff' }}
            >
              {resumeInfo?.title ? resumeInfo.title.charAt(0).toUpperCase() : 'R'}
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                {resumeInfo?.title || 'Editing Resume'}
              </h1>
              <p className="text-xs text-slate-500">
                {resumeInfo?.targetJobTitle || resumeInfo?.jobTitle || 'Target position not set'}
              </p>
            </div>
          </div>

          {/* Completion Progress Widget */}
          <div className="w-full sm:w-64 space-y-1.5 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1">
                {completion.status === 'COMPLETE' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Clock className="h-3.5 w-3.5 text-amber-500" />
                )}
                Resume Completion
              </span>
              <span className="font-mono text-primary">{completion.percentage}%</span>
            </div>

            <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${completion.percentage}%`,
                  backgroundColor: resumeInfo?.themeColor || '#9f5bff',
                }}
              />
            </div>
          </div>
        </div>

        {/* 2-Column Split Editor */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Controls Column */}
          <div className="lg:col-span-6 space-y-4">
            <FormSection />
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-6 sticky top-6">
            <div className="mb-2 flex justify-between items-center px-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Live Document Preview
              </span>
              <span className="text-[11px] text-slate-400">Updates dynamically</span>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200/50 dark:bg-slate-900/50 p-2 sm:p-4 max-h-[82vh] overflow-y-auto">
              <ResumePreview />
            </div>
          </div>
        </div>
      </div>
    </ResumeInfoContext.Provider>
  );
}

export default EditResume;
