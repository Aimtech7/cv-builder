import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';

function PersonalDetail({ enabledNext, onAutosave }) {
  const params = useParams();
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    jobTitle: '',
    address: '',
    city: '',
    country: '',
    postalCode: '',
    phone: '',
    email: '',
    profilePhoto: '',
    linkedin: '',
    github: '',
    portfolio: '',
    otherLink: '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resumeInfo) {
      setFormData({
        firstName: resumeInfo.firstName || '',
        lastName: resumeInfo.lastName || '',
        jobTitle: resumeInfo.jobTitle || '',
        address: resumeInfo.address || '',
        city: resumeInfo.city || '',
        country: resumeInfo.country || '',
        postalCode: resumeInfo.postalCode || '',
        phone: resumeInfo.phone || '',
        email: resumeInfo.email || '',
        profilePhoto: resumeInfo.profilePhoto || '',
        linkedin: resumeInfo.linkedin || '',
        github: resumeInfo.github || '',
        portfolio: resumeInfo.portfolio || '',
        otherLink: resumeInfo.otherLink || '',
      });
    }
  }, [resumeInfo]);

  const handleInputChange = (e) => {
    if (enabledNext) enabledNext(false);
    const { name, value } = e.target;

    const updated = {
      ...formData,
      [name]: value,
    };

    setFormData(updated);
    setResumeInfo((prev) => ({
      ...prev,
      ...updated,
      personalDetail: updated,
    }));

    if (onAutosave) {
      onAutosave(updated);
    }
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        ...formData,
        personalDetail: formData,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Personal details saved!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save personal details.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4">
      <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Personal Information</h2>
      <p className="text-xs text-slate-500">Get started with your primary contact and professional links</p>

      <form onSubmit={onSave} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">First Name *</label>
            <Input
              name="firstName"
              value={formData.firstName}
              required
              onChange={handleInputChange}
              placeholder="e.g. Alex"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Last Name *</label>
            <Input
              name="lastName"
              value={formData.lastName}
              required
              onChange={handleInputChange}
              placeholder="e.g. Morgan"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Job / Professional Title *</label>
            <Input
              name="jobTitle"
              value={formData.jobTitle}
              required
              onChange={handleInputChange}
              placeholder="e.g. Full Stack Developer"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email *</label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              required
              onChange={handleInputChange}
              placeholder="alex@example.com"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone *</label>
            <Input
              type="tel"
              name="phone"
              value={formData.phone}
              required
              onChange={handleInputChange}
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">City</label>
            <Input
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="e.g. San Francisco"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Country</label>
            <Input
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              placeholder="e.g. USA"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Street Address (Optional)</label>
            <Input
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="e.g. 525 N Tryon St"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Profile Photo URL (Optional)</label>
            <Input
              name="profilePhoto"
              value={formData.profilePhoto}
              onChange={handleInputChange}
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">LinkedIn URL</label>
            <Input
              name="linkedin"
              value={formData.linkedin}
              onChange={handleInputChange}
              placeholder="https://linkedin.com/in/username"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub URL</label>
            <Input
              name="github"
              value={formData.github}
              onChange={handleInputChange}
              placeholder="https://github.com/username"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Portfolio Website</label>
            <Input
              name="portfolio"
              value={formData.portfolio}
              onChange={handleInputChange}
              placeholder="https://myportfolio.com"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Other Link</label>
            <Input
              name="otherLink"
              value={formData.otherLink}
              onChange={handleInputChange}
              placeholder="e.g. Twitter / Dribbble URL"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={loading}>
            {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Personal Info'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default PersonalDetail;
