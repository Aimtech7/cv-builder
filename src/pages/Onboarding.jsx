import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser, useAuth } from '@clerk/react';
import { syncUserWithApp, updateAppUserProfile } from '@/lib/userSync';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Briefcase, Globe, Sparkles, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import APP_CONFIG from '@/config/appConfig';

function Onboarding() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    displayName: '',
    targetRole: 'Software Developer',
    careerLevel: 'Mid Level',
    country: 'United States',
    cvLanguage: 'English',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      navigate('/auth/sign-in');
      return;
    }

    if (user) {
      const appUser = syncUserWithApp(user);
      if (appUser?.onboardingCompleted) {
        navigate('/dashboard');
        return;
      }

      setFormData({
        displayName: appUser?.displayName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Alex Morgan',
        targetRole: appUser?.targetRole || 'Software Developer',
        careerLevel: appUser?.careerLevel || 'Mid Level',
        country: appUser?.country || 'United States',
        cvLanguage: appUser?.cvLanguage || 'English',
      });
    }
  }, [user, isLoaded, isSignedIn, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const clerkUserId = user.id || 'user_demo_123';
    updateAppUserProfile(clerkUserId, {
      ...formData,
      onboardingCompleted: true,
    });

    setTimeout(() => {
      setSaving(false);
      navigate('/dashboard');
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="max-w-xl w-full bg-white dark:bg-slate-900 border rounded-2xl shadow-xl p-6 sm:p-10 space-y-6">
        
        {/* Header Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" /> Welcome to {APP_CONFIG.name}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Let&apos;s personalize your experience
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            It takes under 30 seconds to configure your target career defaults.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Display Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-primary" /> Preferred Display Name
            </label>
            <Input
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              placeholder="e.g. Alex Morgan"
              required
              className="bg-slate-50 dark:bg-slate-800"
            />
          </div>

          {/* Target Role & Career Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-primary" /> Target Role / Job Title
              </label>
              <Input
                name="targetRole"
                value={formData.targetRole}
                onChange={handleChange}
                placeholder="e.g. Full Stack Developer"
                required
                className="bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                Career Level
              </label>
              <select
                name="careerLevel"
                value={formData.careerLevel}
                onChange={handleChange}
                className="w-full h-10 px-3 rounded-md border text-sm bg-slate-50 dark:bg-slate-800 border-input text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Fresher / Entry Level">Fresher / Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>
          </div>

          {/* Country & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary" /> Country / Region
              </label>
              <Input
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="e.g. Kenya, United States"
                required
                className="bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                CV Language
              </label>
              <select
                name="cvLanguage"
                value={formData.cvLanguage}
                onChange={handleChange}
                className="w-full h-10 px-3 rounded-md border text-sm bg-slate-50 dark:bg-slate-800 border-input text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="English">English</option>
                <option value="Swahili">Swahili</option>
                <option value="French">French</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
              </select>
            </div>
          </div>

          {/* Action button */}
          <div className="pt-4">
            <Button type="submit" className="w-full py-6 text-base font-semibold flex items-center justify-center gap-2" disabled={saving}>
              {saving ? (
                <>Setting up workspace...</>
              ) : (
                <>
                  Complete Setup & Launch Dashboard <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          <div className="flex justify-center items-center gap-2 text-xs text-slate-500 pt-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Standard USER role assigned securely
          </div>
        </form>

      </div>
    </div>
  );
}

export default Onboarding;
