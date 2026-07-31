import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { BarChart3, Eye, Download, TrendingUp, Calendar, ExternalLink } from 'lucide-react';
import { getResumeAnalytics } from '@/lib/publicService';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function ResumeAnalyticsModal({ open, onOpenChange, resume }) {
  if (!resume) return null;

  const resumeId = resume.documentId || resume.resumeId || resume.id;
  const [analytics, setAnalytics] = useState({ totalViews: 0, totalDownloads: 0, logs: [] });

  useEffect(() => {
    if (open) {
      const data = getResumeAnalytics(resumeId);
      setAnalytics(data);
    }
  }, [open, resumeId]);

  // Aggregate stats by date for chart
  const getChartData = () => {
    const datesMap = {};

    // Populate last 7 days baseline
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      datesMap[dateStr] = { date: dateStr.slice(5), views: 0, downloads: 0 };
    }

    analytics.logs.forEach((log) => {
      const dateStr = log.timestamp ? log.timestamp.split('T')[0] : '';
      if (datesMap[dateStr]) {
        if (log.type === 'VIEW') datesMap[dateStr].views += 1;
        if (log.type === 'DOWNLOAD') datesMap[dateStr].downloads += 1;
      }
    });

    return Object.values(datesMap);
  };

  const chartData = getChartData();
  const conversionRate = analytics.totalViews > 0
    ? Math.round((analytics.totalDownloads / analytics.totalViews) * 100)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <BarChart3 className="h-5 w-5 text-indigo-600" /> Resume Link Analytics
          </DialogTitle>
          <DialogDescription>
            Performance metrics and traffic logs for <strong>"{resume.title}"</strong>.
          </DialogDescription>
        </DialogHeader>

        {/* Top Summary Metrics Cards */}
        <div className="grid grid-cols-3 gap-3 my-2">
          <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 p-3.5 rounded-xl">
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" /> Total Views
            </span>
            <div className="text-2xl font-black text-indigo-950 dark:text-indigo-100 mt-1">
              {analytics.totalViews}
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 p-3.5 rounded-xl">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Download className="h-3.5 w-3.5" /> Downloads
            </span>
            <div className="text-2xl font-black text-emerald-950 dark:text-emerald-100 mt-1">
              {analytics.totalDownloads}
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900 p-3.5 rounded-xl">
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> Download Rate
            </span>
            <div className="text-2xl font-black text-amber-950 dark:text-amber-100 mt-1">
              {conversionRate}%
            </div>
          </div>
        </div>

        {/* 7-Day Performance Chart */}
        <div className="border rounded-xl p-4 bg-slate-50 dark:bg-slate-900 space-y-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">7-Day Activity Trend</span>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="views" name="Views" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="downloads" name="Downloads" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Traffic Activity Logs */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Recent Access Logs</span>
          <div className="max-h-36 overflow-y-auto border rounded-xl divide-y text-xs bg-white dark:bg-slate-900">
            {analytics.logs.length === 0 ? (
              <p className="p-3 text-center text-slate-400 text-xs">No public link activity recorded yet.</p>
            ) : (
              analytics.logs.slice(-10).reverse().map((log, i) => (
                <div key={i} className="p-2.5 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    {log.type === 'VIEW' ? (
                      <Eye className="h-3.5 w-3.5 text-indigo-500" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">
                      {log.type === 'VIEW' ? 'Public Resume Viewed' : 'PDF Resume Downloaded'}
                    </strong>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(log.timestamp).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
