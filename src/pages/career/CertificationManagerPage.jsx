import React, { useState } from 'react';
import { 
  Award, Calendar, CheckCircle2, AlertCircle, Clock, ExternalLink, Plus, Trash2, Sparkles 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const SAMPLE_CERTS = [
  {
    id: 'c1',
    title: 'Certified Public Accountant - CPA(K)',
    organization: 'ICPAK (Institute of Certified Public Accountants of Kenya)',
    issueDate: '2021-06-15',
    expiryDate: '2026-12-31',
    credentialUrl: 'https://icpak.com/verify/10293',
    status: 'Active',
  },
  {
    id: 'c2',
    title: 'Advanced Cardiac Life Support (ACLS)',
    organization: 'American Heart Association / Kenya Heart Foundation',
    issueDate: '2023-02-10',
    expiryDate: '2025-02-10',
    credentialUrl: '',
    status: 'Expiring Soon',
  },
  {
    id: 'c3',
    title: 'Teachers Service Commission Registration (TSC)',
    organization: 'Ministry of Education Kenya',
    issueDate: '2019-08-01',
    expiryDate: 'Lifetime',
    credentialUrl: 'https://tsc.go.ke',
    status: 'Active',
  },
];

export default function CertificationManagerPage() {
  const [certifications, setCertifications] = useState(SAMPLE_CERTS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');

  const handleAddCert = (e) => {
    e.preventDefault();
    if (!title || !organization) {
      toast.error('Please provide certification title and issuing body.');
      return;
    }
    const newCert = {
      id: Date.now().toString(),
      title,
      organization,
      issueDate: issueDate || 'N/A',
      expiryDate: expiryDate || 'Lifetime',
      credentialUrl,
      status: 'Active',
    };
    setCertifications([...certifications, newCert]);
    setShowAddModal(false);
    setTitle('');
    setOrganization('');
    setIssueDate('');
    setExpiryDate('');
    setCredentialUrl('');
    toast.success('Certification saved!');
  };

  const removeCert = (id) => {
    setCertifications(certifications.filter(c => c.id !== id));
    toast.info('Certification removed.');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-2">
            <Award className="w-3.5 h-3.5" /> Professional License & Credential Manager
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Certification Manager</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Track licenses, certifications, expiry dates, renewal reminders, and verification links across all professions.
          </p>
        </div>

        <Button onClick={() => setShowAddModal(!showAddModal)} size="sm" className="gap-1.5 text-xs font-semibold">
          <Plus className="w-4 h-4" /> Add Certification
        </Button>
      </div>

      {/* Add Form */}
      {showAddModal && (
        <form onSubmit={handleAddCert} className="bg-white dark:bg-slate-900 border p-5 rounded-xl space-y-4 shadow-sm">
          <h3 className="font-bold text-sm">Add New License / Certification</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Certification Name</label>
              <Input placeholder="e.g. CPA(K), Registered Nurse License, AWS Certified" value={title} onChange={(e) => setTitle(e.target.value)} className="text-xs" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Issuing Authority / Organization</label>
              <Input placeholder="e.g. ICPAK, Nursing Council of Kenya, TSC" value={organization} onChange={(e) => setOrganization(e.target.value)} className="text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Issue Date</label>
              <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="text-xs" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Expiry Date (or Lifetime)</label>
              <Input placeholder="e.g. 2026-12-31 or Lifetime" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="text-xs" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Verification URL / Credential ID</label>
              <Input placeholder="https://..." value={credentialUrl} onChange={(e) => setCredentialUrl(e.target.value)} className="text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit" size="sm">Save Credential</Button>
          </div>
        </form>
      )}

      {/* Certifications Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {certifications.map((cert) => {
          const isExpiring = cert.status === 'Expiring Soon';
          return (
            <div key={cert.id} className="bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="outline" className={`text-[10px] font-bold ${
                    isExpiring ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    {cert.status}
                  </Badge>
                  <button onClick={() => removeCert(cert.id)} className="text-slate-400 hover:text-red-500 p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2">{cert.title}</h3>
                <p className="text-xs font-medium text-slate-500 mt-0.5">{cert.organization}</p>
              </div>

              <div className="text-xs text-slate-500 border-t pt-2 space-y-1">
                <div className="flex justify-between">
                  <span>Issued:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{cert.issueDate}</span>
                </div>
                <div className="flex justify-between">
                  <span>Expires:</span>
                  <span className={`font-semibold ${isExpiring ? 'text-amber-600 font-bold' : 'text-slate-700 dark:text-slate-300'}`}>
                    {cert.expiryDate}
                  </span>
                </div>
                {cert.credentialUrl && (
                  <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold pt-1">
                    <ExternalLink className="w-3 h-3" /> Verify Credential
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
