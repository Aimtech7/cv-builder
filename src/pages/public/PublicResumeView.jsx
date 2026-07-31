import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  getPublicResumeBySlug,
  recordPublicView,
  recordPublicDownload,
} from '@/lib/publicService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, FileText, Download, AlertCircle, Eye, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

import TemplateRenderer from '@/templates/TemplateRenderer';

export default function PublicResumeView() {
  const { slug } = useParams();

  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [settings, setSettings] = useState(null);

  const loadPublicResume = (pass = '') => {
    setLoading(true);
    setErrorMsg('');

    const res = getPublicResumeBySlug(slug, pass);

    if (res.success) {
      setResumeData(res.resume);
      setSettings(res.settings);
      setRequiresPassword(false);
      // Record public view
      recordPublicView(slug, document.referrer || 'Direct');
    } else if (res.requiresPassword) {
      setRequiresPassword(true);
    } else {
      setErrorMsg(res.error || 'Unable to access public resume.');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (slug) {
      loadPublicResume();
    }
  }, [slug]);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!password) return;
    loadPublicResume(password);
  };

  const handleDownloadPdf = () => {
    if (slug) {
      recordPublicDownload(slug);
    }
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <FileText className="h-10 w-10 text-indigo-600 animate-pulse mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Loading public resume...</p>
        </div>
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-sm w-full bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-xl space-y-4 text-center">
          <div className="h-12 w-12 bg-amber-100 dark:bg-amber-950/60 rounded-full flex items-center justify-center mx-auto text-amber-600">
            <Lock className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Password Protected CV</h2>
            <p className="text-xs text-slate-500">Enter password set by the owner to view this resume.</p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <Input
              type="password"
              placeholder="Enter Password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-xs"
            />
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
              Unlock Resume
            </Button>
          </form>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-xl text-center space-y-3">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Access Restricted</h2>
          <p className="text-xs text-slate-500">{errorMsg}</p>
        </div>
      </div>
    );
  }

  // Choose template renderer
  const templateId = resumeData?.templateId || 'tech_lead_photo';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 py-8 px-4 print:py-0 print:px-0 print:bg-white">
      {/* Top Banner Control Bar (hidden in print) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between bg-white dark:bg-slate-900 border p-3.5 rounded-xl shadow-sm print:hidden">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-500" /> Public Resume View
          {settings?.hideContactInfo && (
            <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded text-[10px]">
              Contact Details Masked
            </span>
          )}
        </div>

        <Button onClick={handleDownloadPdf} size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 text-xs">
          <Download className="h-4 w-4" /> Save / Download PDF
        </Button>
      </div>

      {/* Main Resume Canvas Render */}
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden print:shadow-none print:rounded-none">
        <TemplateRenderer templateId={templateId} resume={resumeData} />
      </div>
    </div>
  );
}
