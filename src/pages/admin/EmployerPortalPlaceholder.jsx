import React, { useState } from 'react';
import { 
  Building2, Users, Plus, Briefcase, CheckCircle2, ChevronRight, Search, Sparkles, Filter 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const SAMPLE_POSTINGS = [
  { id: 'p1', title: 'Senior Registered Nurse - ICU', department: 'Healthcare', applicants: 18, status: 'Active' },
  { id: 'p2', title: 'High School Mathematics Educator', department: 'Education', applicants: 24, status: 'Active' },
  { id: 'p3', title: 'Financial Auditor & CPA(K)', department: 'Finance', applicants: 12, status: 'Draft' },
];

export default function EmployerPortalPlaceholder() {
  const [postings, setPostings] = useState(SAMPLE_POSTINGS);
  const [showPostModal, setShowPostModal] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('Healthcare');
  const [description, setDescription] = useState('');

  const handlePostJob = (e) => {
    e.preventDefault();
    if (!jobTitle) {
      toast.error('Please enter a job title.');
      return;
    }
    const newJob = {
      id: Date.now().toString(),
      title: jobTitle,
      department,
      applicants: 0,
      status: 'Active',
    };
    setPostings([newJob, ...postings]);
    setShowPostModal(false);
    setJobTitle('');
    setDescription('');
    toast.success('Job opportunity published to Job Match Engine!');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-2">
            <Building2 className="w-3.5 h-3.5" /> Employer & Corporate Portal Foundation
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Employer Portal</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Post verified career opportunities, screen applicant match scores, and streamline recruitment workflows.
          </p>
        </div>

        <Button onClick={() => setShowPostModal(!showPostModal)} size="sm" className="gap-1.5 text-xs font-semibold">
          <Plus className="w-4 h-4" /> Post New Job
        </Button>
      </div>

      {/* Post Modal */}
      {showPostModal && (
        <form onSubmit={handlePostJob} className="bg-white dark:bg-slate-900 border p-5 rounded-xl space-y-4 shadow-sm">
          <h3 className="font-bold text-sm">Post Opportunity to Talent Network</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Job Title</label>
              <Input placeholder="e.g. Senior Accountant, Clinical Nurse, Driver" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="text-xs" />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Department / Profession</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              >
                <option value="Healthcare">Healthcare / Medical</option>
                <option value="Education">Education / Teaching</option>
                <option value="Finance">Finance / Accounting</option>
                <option value="Technology">Software / IT</option>
                <option value="Logistics">Logistics / Transport</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Job Description & Requirements</label>
            <Textarea rows={3} placeholder="Requirements..." value={description} onChange={(e) => setDescription(e.target.value)} className="text-xs" />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowPostModal(false)}>Cancel</Button>
            <Button type="submit" size="sm">Publish Job</Button>
          </div>
        </form>
      )}

      {/* Job Postings Table */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl shadow-sm divide-y">
        <div className="p-4 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>Active Corporate Postings ({postings.length})</span>
          <span>Talent Matching Active</span>
        </div>

        {postings.map((job) => (
          <div key={job.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
            <div>
              <Badge variant="outline" className="text-[10px] font-bold mb-1">{job.department}</Badge>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{job.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{job.applicants} Candidates Matched via AI Matcher</p>
            </div>

            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">{job.status}</Badge>
              <Button size="xs" variant="outline" onClick={() => toast.info(`Opening ATS pipeline for ${job.title}...`)}>
                View Applicants ({job.applicants})
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
