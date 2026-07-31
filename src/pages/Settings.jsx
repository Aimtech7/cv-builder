import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/react';
import { syncUserWithApp, updateAppUserProfile } from '@/lib/userSync';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { User, Shield, Key, CheckCircle2, Save } from 'lucide-react';

function Settings() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('profile');

  const [formData, setFormData] = useState({
    displayName: '',
    targetRole: '',
    careerLevel: '',
    country: '',
    cvLanguage: '',
  });

  const [appUser, setAppUser] = useState(null);

  useEffect(() => {
    if (user) {
      const synced = syncUserWithApp(user);
      setAppUser(synced);
      setFormData({
        displayName: synced?.displayName || '',
        targetRole: synced?.targetRole || 'Full Stack Developer',
        careerLevel: synced?.careerLevel || 'Mid Level',
        country: synced?.country || 'United States',
        cvLanguage: synced?.cvLanguage || 'English',
      });
    }
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!user) return;

    const clerkUserId = user.id || 'user_demo_123';
    const updated = updateAppUserProfile(clerkUserId, formData);
    setAppUser(updated);
    toast.success('Settings updated successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Account Settings</h1>
        <p className="text-sm text-slate-500">Manage your SaaS profile, target roles, and security settings.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <User className="h-4 w-4" /> Profile & Career
        </button>

        <button
          onClick={() => setActiveTab('account')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'account'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Shield className="h-4 w-4" /> Account Details
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'security'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Key className="h-4 w-4" /> Security
        </button>
      </div>

      {/* Tab: Profile */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border rounded-2xl p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
              Display Name
            </label>
            <Input
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                Target Job Title / Role
              </label>
              <Input
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                Career Level
              </label>
              <select
                value={formData.careerLevel}
                onChange={(e) => setFormData({ ...formData, careerLevel: e.target.value })}
                className="w-full h-10 px-3 rounded-md border text-sm bg-background border-input"
              >
                <option value="Fresher / Entry Level">Fresher / Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                Country / Location
              </label>
              <Input
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                CV Language
              </label>
              <select
                value={formData.cvLanguage}
                onChange={(e) => setFormData({ ...formData, cvLanguage: e.target.value })}
                className="w-full h-10 px-3 rounded-md border text-sm bg-background border-input"
              >
                <option value="English">English</option>
                <option value="Swahili">Swahili</option>
                <option value="French">French</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <Button type="submit" className="flex items-center gap-2">
              <Save className="h-4 w-4" /> Save Profile
            </Button>
          </div>
        </form>
      )}

      {/* Tab: Account */}
      {activeTab === 'account' && (
        <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Primary Email</div>
              <div className="font-medium text-sm text-slate-900 dark:text-slate-100">{appUser?.email}</div>
            </div>
            <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2.5 py-1 rounded-full font-medium">Verified</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Account Role</div>
              <div className="font-medium text-sm text-slate-900 dark:text-slate-100">{appUser?.role || 'USER'}</div>
            </div>
            <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-400">Non-Elevatable</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Internal User ID</div>
              <div className="font-mono text-xs text-slate-600 dark:text-slate-400">{appUser?.internalId}</div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Clerk Stable ID</div>
              <div className="font-mono text-xs text-slate-600 dark:text-slate-400">{appUser?.clerkUserId}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Security */}
      {activeTab === 'security' && (
        <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 space-y-4 text-center py-10">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
          <h2 className="text-lg font-bold">Authentication Managed by Clerk Identity</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Your credentials and multi-factor authentication are safely handled by Clerk.
          </p>
        </div>
      )}

    </div>
  );
}

export default Settings;
