import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Github, Loader2, Sparkles, FolderGit2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useUser } from '@clerk/react';

export default function GitHubImportModal({ open, onOpenChange, onImportSuccess, currentProjects = [] }) {
  const { user } = useUser();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [importedProjects, setImportedProjects] = useState([]);

  const handleFetchRepos = async () => {
    if (!username.trim()) {
      toast.error('Please enter a valid GitHub username.');
      return;
    }

    setLoading(true);
    setImportedProjects([]);

    try {
      const res = await fetch('/api/github/import-user-repos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          userId: user?.primaryEmailAddress?.emailAddress || 'demo@aichef.app',
        }),
      });

      const data = await res.json();

      if (data.success && data.data?.projects) {
        setImportedProjects(data.data.projects);
        toast.success(`Extracted ${data.data.projects.length} repository project entries with AI!`);
      } else {
        throw new Error(data.error || 'Failed to fetch repositories.');
      }
    } catch (err) {
      console.error('GitHub import error:', err);
      toast.error(err.message || 'Failed to fetch GitHub projects.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProjectsToResume = () => {
    if (!importedProjects.length) return;

    if (onImportSuccess) {
      onImportSuccess(importedProjects);
    }
    toast.success('Added GitHub projects to resume!');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Github className="h-5 w-5 text-slate-900 dark:text-white" /> Import GitHub Projects
          </DialogTitle>
          <DialogDescription>
            Enter a public GitHub handle to convert top repositories into polished resume project entries with AI.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub Username</label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. octocat or torvalds"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="text-xs"
              />
              <Button onClick={handleFetchRepos} disabled={loading || !username.trim()} size="sm" className="bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shrink-0 gap-1">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Fetch
              </Button>
            </div>
          </div>

          {importedProjects.length > 0 && (
            <div className="space-y-2 border rounded-xl p-3 bg-slate-50 dark:bg-slate-900 max-h-52 overflow-y-auto">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-emerald-500" /> Extracted Projects ({importedProjects.length})
              </span>
              <div className="space-y-2 text-xs">
                {importedProjects.map((p, i) => (
                  <div key={i} className="border p-2 rounded-lg bg-white dark:bg-slate-800 space-y-1">
                    <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{p.title}</strong>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px]">{p.description}</p>
                    <span className="text-[10px] text-slate-400 block font-mono">Tech: {p.techStack}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleAddProjectsToResume}
            disabled={!importedProjects.length}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Add to Resume Projects
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
