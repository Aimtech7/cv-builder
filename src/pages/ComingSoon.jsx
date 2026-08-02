import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowLeft, Clock } from 'lucide-react';

function ComingSoon({ title, badge, description }) {
  return (
    <div className="max-w-3xl mx-auto my-12 p-8 sm:p-12 bg-white dark:bg-slate-900 border rounded-2xl shadow-sm text-center space-y-6">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold">
        <Clock className="h-4 w-4" /> {badge || 'Future Feature Roadmap'}
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          {title}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto text-sm sm:text-base">
          {description || 'This module will become active in an upcoming platform release.'}
        </p>
      </div>

      <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed text-left space-y-3">
        <div className="flex items-center gap-2 font-semibold text-xs uppercase text-slate-700 dark:text-slate-300">
          <Sparkles className="h-4 w-4 text-primary" /> Feature Status
        </div>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 list-disc list-inside">
          <li>Core Platform Engine: Active</li>
          <li>Resume & CV Customization: Active</li>
          <li>Templates, AI Assistant, Monetization & Career Workspace: Active</li>
        </ul>
      </div>

      <div className="pt-2 flex justify-center gap-4">
        <Link to="/dashboard">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
        <Link to="/dashboard/resumes">
          <Button className="flex items-center gap-2">
            View My Resumes
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default ComingSoon;
