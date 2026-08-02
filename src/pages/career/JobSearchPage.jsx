import React, { useState } from 'react';
import { 
  Search, Briefcase, MapPin, Building2, Filter, Sparkles, Bookmark, 
  Send, ExternalLink, ArrowRight, DollarSign, CheckCircle2, FileText, 
  Layers, ChevronRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

// Sample jobs covering diverse professions
const SAMPLE_JOBS = [
  {
    id: 'job-1',
    title: 'Senior Clinical Nurse',
    company: 'Aga Khan University Hospital',
    location: 'Nairobi, Kenya',
    type: 'Full-time',
    workplace: 'On-site',
    profession: 'Nurse / Healthcare',
    salary: 'KES 180,000 - 240,000 / mo',
    posted: '2 days ago',
    matchScore: 94,
    description: 'Looking for a registered nurse with 4+ years in acute care, patient triage, electronic medical records (EMR), and quality healthcare delivery.',
    skills: ['Patient Care', 'EMR Systems', 'Triage', 'BLS/ACLS', 'Clinical Records'],
  },
  {
    id: 'job-2',
    title: 'High School Mathematics & Physics Teacher',
    company: 'Brookhouse School',
    location: 'Nairobi, Kenya',
    type: 'Full-time',
    workplace: 'On-site',
    profession: 'Teacher / Educator',
    salary: 'KES 120,000 - 160,000 / mo',
    posted: '1 day ago',
    matchScore: 89,
    description: 'Seeking an enthusiastic STEM educator to lead IGCSE and A-Level mathematics curricula, foster student engagement, and coordinate extracurricular science activities.',
    skills: ['Curriculum Development', 'IGCSE/STEM', 'Classroom Management', 'Student Assessment'],
  },
  {
    id: 'job-3',
    title: 'Senior Accountant & Tax Specialist',
    company: 'PwC Kenya',
    location: 'Nairobi, Kenya / Remote',
    type: 'Full-time',
    workplace: 'Hybrid',
    profession: 'Accountant / Finance',
    salary: 'KES 220,000 - 310,000 / mo',
    posted: '3 days ago',
    matchScore: 92,
    description: 'CPA(K) qualified accountant required to oversee corporate financial auditing, tax compliance, QuickBooks/SAP reporting, and monthly financial statements.',
    skills: ['CPA(K)', 'Corporate Tax', 'Auditing', 'QuickBooks', 'Financial Statements'],
  },
  {
    id: 'job-4',
    title: 'Senior Full Stack Software Engineer',
    company: 'Safaricom PLC',
    location: 'Nairobi, Kenya',
    type: 'Full-time',
    workplace: 'Hybrid',
    profession: 'Software Developer',
    salary: 'KES 350,000 - 500,000 / mo',
    posted: 'Just now',
    matchScore: 96,
    description: 'Architect scalable cloud services and microservices powering M-PESA and digital financial services using React, Node.js, and PostgreSQL.',
    skills: ['React', 'Node.js', 'PostgreSQL', 'Microservices', 'Cloud Architecture'],
  },
  {
    id: 'job-5',
    title: 'Project Manager - NGO Development',
    company: 'USAID / World Vision',
    location: 'Kisumu, Kenya',
    type: 'Contract',
    workplace: 'On-site',
    profession: 'NGO Professional / Project Manager',
    salary: 'KES 250,000 - 340,000 / mo',
    posted: '4 days ago',
    matchScore: 88,
    description: 'Lead community development programs, donor reporting, monitoring & evaluation (M&E), stakeholder coordination, and budget administration.',
    skills: ['Project Management', 'Grant Writing', 'M&E', 'Donor Compliance', 'Stakeholder Management'],
  },
  {
    id: 'job-6',
    title: 'Commercial Fleet Driver & Logistics Officer',
    company: 'DHL Express Kenya',
    location: 'Mombasa, Kenya',
    type: 'Full-time',
    workplace: 'On-site',
    profession: 'Logistics / Driver',
    salary: 'KES 75,000 - 110,000 / mo',
    posted: '5 days ago',
    matchScore: 85,
    description: 'Responsible for safe long-distance freight delivery, route optimization, vehicle maintenance logs, customs documentation, and cargo verification.',
    skills: ['Class BCE License', 'Fleet Management', 'Route Optimization', 'Customs Docs', 'Safety Audits'],
  },
];

export default function JobSearchPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProfession, setSelectedProfession] = useState('All');
  const [selectedWorkplace, setSelectedWorkplace] = useState('All');
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [selectedJob, setSelectedJob] = useState(SAMPLE_JOBS[0]);

  const professions = ['All', 'Nurse / Healthcare', 'Teacher / Educator', 'Accountant / Finance', 'Software Developer', 'NGO Professional / Project Manager', 'Logistics / Driver'];

  const filteredJobs = SAMPLE_JOBS.filter(job => {
    const matchesQuery = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProf = selectedProfession === 'All' || job.profession === selectedProfession;
    const matchesWork = selectedWorkplace === 'All' || job.workplace === selectedWorkplace;
    return matchesQuery && matchesProf && matchesWork;
  });

  const toggleSaveJob = (id) => {
    if (savedJobIds.includes(id)) {
      setSavedJobIds(savedJobIds.filter(jId => jId !== id));
      toast.info('Job removed from saved jobs.');
    } else {
      setSavedJobIds([...savedJobIds, id]);
      toast.success('Job saved to your Job Tracker dashboard.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> AI Job Matching for All Professions
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">AI Job Search & Match Engine</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Discover opportunities tailored to your unique profession, compare requirements, and tailor applications instantly.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard/applications')}>
            <Briefcase className="w-4 h-4 mr-2 text-primary" /> Application Tracker ({savedJobIds.length})
          </Button>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by Job Title, Company, or Skill (e.g. Teacher, Nurse, Accountant, React)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedProfession}
              onChange={(e) => setSelectedProfession(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <option value="All">All Professions</option>
              {professions.filter(p => p !== 'All').map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={selectedWorkplace}
              onChange={(e) => setSelectedWorkplace(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <option value="All">All Workplaces</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
        </div>
      </div>

      {/* Job Grid / Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Job List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
            <span>{filteredJobs.length} Opportunities Found</span>
            <span>Sorted by AI Relevance</span>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="p-8 text-center border rounded-xl bg-white dark:bg-slate-900">
              <Search className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold">No jobs matched your filters.</p>
              <p className="text-xs text-slate-500 mt-1">Try resetting search parameters or selecting &quot;All Professions&quot;.</p>
            </div>
          ) : (
            filteredJobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              const isSaved = savedJobIds.includes(job.id);
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className={`p-4 border rounded-xl bg-white dark:bg-slate-900 cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-primary ring-1 ring-primary shadow-md' 
                      : 'hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{job.title}</h3>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> {job.company}
                      </p>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900 text-[11px] font-bold">
                      {job.matchScore}% Match
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">{job.workplace}</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t text-slate-500">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{job.salary}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleSaveJob(job.id); }}
                      className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${isSaved ? 'text-primary' : 'text-slate-400'}`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-primary' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Job Detail Panel */}
        <div className="lg:col-span-7">
          {selectedJob ? (
            <div className="p-6 border rounded-xl bg-white dark:bg-slate-900 space-y-6 sticky top-20 shadow-sm">
              <div className="flex items-start justify-between border-b pb-4">
                <div>
                  <Badge variant="outline" className="mb-2 text-[10px] font-semibold">
                    {selectedJob.profession}
                  </Badge>
                  <h2 className="text-xl font-bold">{selectedJob.title}</h2>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2 mt-1">
                    <Building2 className="w-4 h-4 text-primary" /> {selectedJob.company} • <MapPin className="w-4 h-4 text-slate-400" /> {selectedJob.location}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{selectedJob.matchScore}%</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Resume Match</div>
                </div>
              </div>

              {/* Quick Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Salary</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedJob.salary}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Type</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedJob.type} ({selectedJob.workplace})</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Posted</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedJob.posted}</span>
                </div>
              </div>

              {/* Overview */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Role Overview</h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{selectedJob.description}</p>
              </div>

              {/* Skills */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Required Competencies</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJob.skills.map((skill) => (
                    <span key={skill} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Actions Toolbar */}
              <div className="border-t pt-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">One-Click AI Career Actions</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button 
                    className="w-full justify-start text-xs font-semibold"
                    onClick={() => navigate('/dashboard/career/resume-match')}
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-2 text-yellow-300" /> Tailor Resume to Job
                  </Button>

                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-xs font-semibold"
                    onClick={() => navigate(`/dashboard/cover-letters/new?jobTitle=${encodeURIComponent(selectedJob.title)}&company=${encodeURIComponent(selectedJob.company)}`)}
                  >
                    <FileText className="w-3.5 h-3.5 mr-2 text-primary" /> Generate Cover Letter
                  </Button>

                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-xs font-semibold"
                    onClick={() => navigate(`/dashboard/interview-prep?role=${encodeURIComponent(selectedJob.title)}`)}
                  >
                    <Layers className="w-3.5 h-3.5 mr-2 text-purple-500" /> Prepare Interview Questions
                  </Button>

                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-xs font-semibold"
                    onClick={() => toggleSaveJob(selectedJob.id)}
                  >
                    <Bookmark className="w-3.5 h-3.5 mr-2 text-emerald-500" /> 
                    {savedJobIds.includes(selectedJob.id) ? 'Saved in Tracker' : 'Save to Job Tracker'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center border rounded-xl bg-white dark:bg-slate-900 text-slate-500">
              Select a job to inspect details and initiate AI actions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
