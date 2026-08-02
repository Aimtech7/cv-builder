import React, { useState } from 'react';
import { 
  FolderLock, UploadCloud, FileText, Award, Lock, Trash2, HardDrive, Download, Sparkles 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { getUserPlanTier } from '@/lib/entitlements';
import { useUser } from '@clerk/react';

const INITIAL_FILES = [
  { id: 'v1', name: 'Master_Resume_2026.pdf', category: 'Resume', size: '2.1 MB', date: '2026-07-28' },
  { id: 'v2', name: 'Nairobi_Hospital_Reference.pdf', category: 'Recommendation', size: '1.4 MB', date: '2026-06-12' },
  { id: 'v3', name: 'CPA_K_Certificate_Official.pdf', category: 'Certificate', size: '3.8 MB', date: '2026-05-04' },
];

export default function CareerVaultPage() {
  const { user } = useUser();
  const planTier = getUserPlanTier(user);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [fileName, setFileName] = useState('');
  const [category, setCategory] = useState('Certificate');

  const quotaLabel = planTier === 'PREMIUM' ? '1.0 GB' : planTier === 'PRO' ? '100 MB' : '10 MB';
  const usedSize = '7.3 MB';

  const handleUpload = (e) => {
    e.preventDefault();
    if (!fileName) {
      toast.error('Please specify a document name.');
      return;
    }
    const newFile = {
      id: Date.now().toString(),
      name: fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`,
      category,
      size: '1.8 MB',
      date: new Date().toISOString().split('T')[0],
    };
    setFiles([newFile, ...files]);
    setFileName('');
    toast.success('Document encrypted & saved to Career Vault!');
  };

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
    toast.info('Document deleted from Vault.');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-semibold mb-2">
            <FolderLock className="w-3.5 h-3.5" /> Encrypted Cloud Storage
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Career Vault</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Securely store master resumes, transcripts, certificates, recommendation letters, and career assets in one central location.
          </p>
        </div>

        {/* Storage Bar */}
        <div className="bg-white dark:bg-slate-900 border p-3.5 rounded-xl text-xs space-y-1.5 min-w-[220px]">
          <div className="flex justify-between font-bold">
            <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5 text-purple-500" /> Storage Used</span>
            <span>{usedSize} / {quotaLabel}</span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-purple-600 rounded-full" style={{ width: '15%' }} />
          </div>
        </div>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="bg-white dark:bg-slate-900 border p-5 rounded-xl space-y-4 shadow-sm">
        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-purple-500" /> Save Document to Vault
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Document Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <option value="Certificate">Certificate / License</option>
              <option value="Resume">Master Resume / CV</option>
              <option value="Cover Letter">Cover Letter</option>
              <option value="Recommendation">Recommendation / Reference</option>
              <option value="Award">Award / Honors</option>
              <option value="Portfolio Asset">Portfolio Asset</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Document Title / File Name</label>
            <Input
              placeholder="e.g. Practicing_License_2026.pdf"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="text-xs"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold">
            Upload & Encrypt
          </Button>
        </div>
      </form>

      {/* Vault List */}
      <div className="bg-white dark:bg-slate-900 border rounded-xl divide-y shadow-sm">
        <div className="p-4 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>{files.length} Secure Documents</span>
          <span>Encrypted Storage Status: Active</span>
        </div>

        {files.map((file) => (
          <div key={file.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-900">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{file.name}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <Badge variant="outline" className="text-[10px] font-semibold">{file.category}</Badge>
                  <span>• {file.size}</span>
                  <span>• Added {file.date}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button size="xs" variant="outline" onClick={() => toast.success(`Downloading ${file.name}...`)}>
                <Download className="w-3.5 h-3.5" />
              </Button>
              <button onClick={() => removeFile(file.id)} className="text-slate-400 hover:text-red-500 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
