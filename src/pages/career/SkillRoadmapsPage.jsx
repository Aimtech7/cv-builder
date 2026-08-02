import React, { useState } from 'react';
import { 
  Compass, Sparkles, CheckCircle2, ChevronRight, BookOpen, 
  Award, Target, RefreshCw, Briefcase, Layers 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const SAMPLE_ROADMAPS = {
  'Nurse / Healthcare Practitioner': {
    target: 'Senior Clinical Nurse Specialist & Ward Manager',
    stages: [
      {
        stage: 'Stage 1: Foundation Clinical Competencies',
        timeframe: 'Months 1-6',
        skills: ['Acute Patient Care', 'EMR/EHR Documentation', 'Triage Protocol', 'Vital Signs Monitoring'],
        certification: 'Basic Life Support (BLS) & ACLS Certification',
      },
      {
        stage: 'Stage 2: Specialized Care & Triage Mastery',
        timeframe: 'Months 6-12',
        skills: ['Intensive Care Procedures', 'Pharmacology Safety', 'Patient Advocacy', 'Cross-department Communication'],
        certification: 'Advanced Nursing Specialist License',
      },
      {
        stage: 'Stage 3: Healthcare Administration & Leadership',
        timeframe: 'Months 12-24',
        skills: ['Ward Resource Management', 'Clinical Auditing', 'Quality Improvement', 'Staff Mentorship'],
        certification: 'Healthcare Leadership & Clinical Management Diploma',
      },
    ],
  },
  'Teacher / Educator': {
    target: 'Head of STEM Department & Master Curriculum Leader',
    stages: [
      {
        stage: 'Stage 1: Pedagogical Foundations & Classroom Tech',
        timeframe: 'Months 1-6',
        skills: ['Student-Centered Learning', 'Formative Assessment', 'Digital Learning Tools', 'Lesson Planning'],
        certification: 'Registered Teaching Council Certification (TSC)',
      },
      {
        stage: 'Stage 2: STEM Curriculum Design & Mentorship',
        timeframe: 'Months 6-12',
        skills: ['IGCSE/A-Level Syllabus Mastery', 'Differentiated Instruction', 'Science Lab Safety', 'Parent Relations'],
        certification: 'Advanced Educational Pedagogy & STEM Master Trainer',
      },
      {
        stage: 'Stage 3: Educational Administration & Department Leadership',
        timeframe: 'Months 12-24',
        skills: ['Faculty Performance Review', 'Curriculum Audit', 'School Budgeting', 'Policy Compliance'],
        certification: 'Diploma in School Management & Educational Leadership',
      },
    ],
  },
  'Accountant / Financial Auditor': {
    target: 'Finance Manager & Chief Financial Auditor',
    stages: [
      {
        stage: 'Stage 1: Financial Accounting & Compliance',
        timeframe: 'Months 1-6',
        skills: ['General Ledger Reconciliations', 'Accounts Payable/Receivable', 'QuickBooks/SAP Operations', 'Tax Filings'],
        certification: 'CPA Section 1 & 2 / ACCA Fundamental Level',
      },
      {
        stage: 'Stage 2: Corporate Tax & Financial Reporting',
        timeframe: 'Months 6-12',
        skills: ['IFRS Standards', 'Internal Audit Controls', 'Corporate Tax Optimization', 'Financial Forecasting'],
        certification: 'CPA(K) Full Qualification / ACCA Affiliate',
      },
      {
        stage: 'Stage 3: Executive Financial Strategy',
        timeframe: 'Months 12-24',
        skills: ['Strategic Budget Planning', 'Risk Mitigation', 'Executive Board Presentations', 'Treasury Management'],
        certification: 'Chartered Financial Analyst (CFA Level 1) / Executive MBA',
      },
    ],
  },
  'Software Engineer': {
    target: 'Senior Full Stack & Cloud Architect',
    stages: [
      {
        stage: 'Stage 1: Core Systems & Web Architecture',
        timeframe: 'Months 1-6',
        skills: ['TypeScript', 'React', 'Node.js/Express', 'PostgreSQL Relational Design'],
        certification: 'Full Stack Web Developer Professional Certificate',
      },
      {
        stage: 'Stage 2: Cloud Systems & DevOps',
        timeframe: 'Months 6-12',
        skills: ['Docker Containerization', 'CI/CD Pipelines', 'AWS/GCP Cloud Deployments', 'System Security'],
        certification: 'AWS Certified Solutions Architect Associate',
      },
      {
        stage: 'Stage 3: Microservices & Scalability',
        timeframe: 'Months 12-24',
        skills: ['Distributed Systems', 'Performance Tuning', 'Domain-Driven Design', 'Technical Leadership'],
        certification: 'Certified Kubernetes Administrator (CKA)',
      },
    ],
  },
};

export default function SkillRoadmapsPage() {
  const [selectedProf, setSelectedProf] = useState('Teacher / Educator');
  const [customGoal, setCustomGoal] = useState('');
  const [activeRoadmap, setActiveRoadmap] = useState(SAMPLE_ROADMAPS['Teacher / Educator']);
  const [loading, setLoading] = useState(false);

  const generateRoadmap = () => {
    setLoading(true);
    setTimeout(() => {
      const data = SAMPLE_ROADMAPS[selectedProf] || {
        target: customGoal || `Senior Specialist in ${selectedProf}`,
        stages: [
          {
            stage: 'Stage 1: Core Professional Competencies',
            timeframe: 'Months 1-6',
            skills: ['Industry Fundamentals', 'Operational Protocols', 'Quality Assurance', 'Domain Tools'],
            certification: 'Foundational Industry Certification',
          },
          {
            stage: 'Stage 2: Advanced Mastery & Efficiency',
            timeframe: 'Months 6-12',
            skills: ['Complex Problem Solving', 'Process Optimization', 'Client/Stakeholder Management'],
            certification: 'Professional Advanced Diploma',
          },
          {
            stage: 'Stage 3: Leadership & Executive Excellence',
            timeframe: 'Months 12-24',
            skills: ['Strategic Planning', 'Team Mentorship', 'Budget Oversight', 'Policy Development'],
            certification: 'Executive Master Specialist Certification',
          },
        ],
      };
      setActiveRoadmap(data);
      setLoading(false);
      toast.success(`Personalized skill roadmap generated for ${selectedProf}!`);
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b pb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-2">
          <Compass className="w-3.5 h-3.5" /> Tailored Skill & Career Roadmaps
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">AI Skill Roadmaps</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Custom step-by-step career development blueprints for any profession. Zero tech-jargon forced onto non-technical careers.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Select Your Profession</label>
            <select
              value={selectedProf}
              onChange={(e) => {
                setSelectedProf(e.target.value);
                if (SAMPLE_ROADMAPS[e.target.value]) {
                  setActiveRoadmap(SAMPLE_ROADMAPS[e.target.value]);
                }
              }}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <option value="Nurse / Healthcare Practitioner">Nurse / Healthcare Practitioner</option>
              <option value="Teacher / Educator">Teacher / Educator</option>
              <option value="Accountant / Financial Auditor">Accountant / Financial Auditor</option>
              <option value="Software Engineer">Software Engineer</option>
              <option value="Commercial Driver / Logistics">Commercial Driver / Logistics</option>
              <option value="Agricultural Specialist / Farmer">Agricultural Specialist / Farmer</option>
              <option value="NGO Project Manager">NGO Project Manager</option>
              <option value="Lawyer / Legal Specialist">Lawyer / Legal Specialist</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Target Career Goal (Optional)</label>
            <Input
              placeholder="e.g. Chief Nursing Officer, Head of School"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <Button onClick={generateRoadmap} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs">
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Building Career Blueprint...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" /> Generate Personalized Roadmap
            </>
          )}
        </Button>
      </div>

      {/* Roadmap Output */}
      {activeRoadmap && (
        <div className="space-y-6">
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-5 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Target Objective</span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{activeRoadmap.target}</h2>
            </div>
            <Badge variant="outline" className="bg-white dark:bg-slate-900 text-emerald-700 border-emerald-300">
              3 Stage Blueprint
            </Badge>
          </div>

          <div className="space-y-4">
            {activeRoadmap.stages.map((stg, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs">
                      {idx + 1}
                    </div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{stg.stage}</h3>
                  </div>
                  <Badge variant="outline" className="text-xs font-semibold">
                    {stg.timeframe}
                  </Badge>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Key Competencies to Acquire</h4>
                  <div className="flex flex-wrap gap-2">
                    {stg.skills.map((skill, sIdx) => (
                      <span key={sIdx} className="px-3 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-200/50">
                  <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Recommended Credential: {stg.certification}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
