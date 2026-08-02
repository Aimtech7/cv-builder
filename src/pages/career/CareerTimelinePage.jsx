import React, { useState } from 'react';
import { 
  Milestone, Calendar, GraduationCap, Briefcase, Award, 
  Sparkles, Plus, Trash2, ChevronRight, Target, CheckCircle2, Flag 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const DEFAULT_TIMELINE = [
  {
    id: '1',
    category: 'Education',
    title: 'Bachelor of Science / Education',
    organization: 'Kenyatta University',
    year: '2018 - 2022',
    description: 'Graduated with Second Class Upper Honors. Specialized in curriculum leadership and STEM pedagogy.',
  },
  {
    id: '2',
    category: 'Employment',
    title: 'Middle School STEM Teacher',
    organization: 'Nairobi Academy',
    year: '2022 - Present',
    description: 'Taught over 350+ students in mathematics and physics. Coordinated robotics club and science fair entries.',
  },
  {
    id: '3',
    category: 'Certification',
    title: 'Certified Pedagogy & STEM Master Trainer',
    organization: 'Teachers Service Commission (TSC)',
    year: '2023',
    description: 'Completed advanced teaching license certification and digital education workshop.',
  },
  {
    id: '4',
    category: 'Future Goal',
    title: 'Head of Department / Curriculum Director',
    organization: 'Target Milestones',
    year: '2027 (Goal)',
    description: 'Transition into school leadership, staff mentoring, and institutional curriculum planning.',
  },
];

export default function CareerTimelinePage() {
  const [items, setItems] = useState(DEFAULT_TIMELINE);
  const [showAddModal, setShowAddModal] = useState(false);
  const [category, setCategory] = useState('Employment');
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [year, setYear] = useState('');
  const [description, setDescription] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!title || !organization) {
      toast.error('Please enter title and organization.');
      return;
    }
    const newItem = {
      id: Date.now().toString(),
      category,
      title,
      organization,
      year: year || 'Present',
      description,
    };
    setItems([newItem, ...items]);
    setShowAddModal(false);
    setTitle('');
    setOrganization('');
    setYear('');
    setDescription('');
    toast.success('Timeline entry added!');
  };

  const removeItem = (id) => {
    setItems(items.filter(i => i.id !== id));
    toast.info('Entry removed.');
  };

  const generateNextSteps = () => {
    setLoadingAi(true);
    setTimeout(() => {
      setAiSuggestions([
        {
          title: 'Enroll in Senior Leadership Certification',
          timeframe: 'Next 6 Months',
          reasoning: 'Will qualify you for department head roles and administration promotions.',
        },
        {
          title: 'Publish Pedagogy Case Study / STEM Article',
          timeframe: '12 Months',
          reasoning: 'Establishes personal branding and thought leadership in your field.',
        },
        {
          title: 'Apply for Regional Educational Advisory Board',
          timeframe: '18 Months',
          reasoning: 'Expands high-level professional network and executive visibility.',
        },
      ]);
      setLoadingAi(false);
      toast.success('AI career next steps generated!');
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-2">
            <Milestone className="w-3.5 h-3.5" /> Visual Career Progression & Future Roadmap
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Career Timeline</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Map education, employment, certifications, awards, and future milestones for a clear, strategic career pathway.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => setShowAddModal(!showAddModal)} size="sm" className="gap-1.5 text-xs font-semibold">
            <Plus className="w-4 h-4" /> Add Entry
          </Button>
          <Button onClick={generateNextSteps} disabled={loadingAi} variant="outline" size="sm" className="gap-1.5 text-xs font-semibold text-indigo-600 border-indigo-200">
            <Sparkles className="w-4 h-4" /> Recommend Next Steps
          </Button>
        </div>
      </div>

      {/* Add Form */}
      {showAddModal && (
        <form onSubmit={handleAddItem} className="bg-white dark:bg-slate-900 border p-5 rounded-xl space-y-4 shadow-sm">
          <h3 className="font-bold text-sm">Add Timeline Item</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              >
                <option value="Education">Education</option>
                <option value="Employment">Employment</option>
                <option value="Internship">Internship</option>
                <option value="Volunteer Work">Volunteer Work</option>
                <option value="Certification">Certification</option>
                <option value="Award / Achievement">Award / Achievement</option>
                <option value="Future Goal">Future Goal</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Title / Role</label>
              <Input placeholder="e.g. Registered Nurse, Senior Accountant" value={title} onChange={(e) => setTitle(e.target.value)} className="text-xs" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Organization / School</label>
              <Input placeholder="e.g. Equity Bank, TSC, Aga Khan" value={organization} onChange={(e) => setOrganization(e.target.value)} className="text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Year / Period</label>
              <Input placeholder="e.g. 2021 - 2023" value={year} onChange={(e) => setYear(e.target.value)} className="text-xs" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Key Details</label>
              <Input placeholder="Brief details or impact" value={description} onChange={(e) => setDescription(e.target.value)} className="text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit" size="sm">Save Item</Button>
          </div>
        </form>
      )}

      {/* AI Recommendations Banner */}
      {aiSuggestions && (
        <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-200">AI Logical Next Steps Recommender</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {aiSuggestions.map((sug, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 p-3.5 rounded-lg border text-xs space-y-1">
                <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200">
                  {sug.timeframe}
                </Badge>
                <h4 className="font-bold text-slate-900 dark:text-slate-100">{sug.title}</h4>
                <p className="text-slate-500 text-[11px]">{sug.reasoning}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline List */}
      <div className="relative border-l-2 border-indigo-200 dark:border-indigo-900 ml-4 pl-6 space-y-6">
        {items.map((item) => (
          <div key={item.id} className="relative group">
            {/* Timeline node */}
            <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-indigo-600 ring-4 ring-white dark:ring-slate-950" />

            <div className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-800 transition-all space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[10px] font-bold text-indigo-600 border-indigo-200">
                      {item.category}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {item.year}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{item.title}</h3>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{item.organization}</p>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {item.description && (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                  {item.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
