import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle, Upload, Image as ImageIcon, X, User, Crop, Sparkles, Linkedin } from 'lucide-react';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import ImageCropPreviewModal from '@/components/custom/ImageCropPreviewModal';

function PersonalDetail({ enabledNext, onAutosave }) {
  const params = useParams();
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [cropModalOpen, setCropModalOpen] = useState(false);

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
  const [fetchingLinkedin, setFetchingLinkedin] = useState(false);

  const handleFetchLinkedin = async () => {
    if (!formData.linkedin || !formData.linkedin.trim()) {
      toast.error('Please enter a public LinkedIn profile URL first.');
      return;
    }

    setFetchingLinkedin(true);
    try {
      const res = await fetch('/api/ai/scrape-linkedin-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: formData.linkedin.trim(),
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        const parsed = data.data;

        const updatedPersonal = {
          ...formData,
          firstName: parsed.firstName || formData.firstName,
          lastName: parsed.lastName || formData.lastName,
          jobTitle: parsed.jobTitle || formData.jobTitle,
          city: parsed.city || formData.city,
          country: parsed.country || formData.country,
          phone: parsed.phone || formData.phone,
          email: parsed.email || formData.email,
          profilePhoto: parsed.userPhoto || parsed.profilePhoto || formData.profilePhoto,
          userPhoto: parsed.userPhoto || parsed.profilePhoto || formData.profilePhoto,
          linkedin: parsed.linkedin || formData.linkedin,
        };

        setFormData(updatedPersonal);

        setResumeInfo((prev) => ({
          ...prev,
          ...updatedPersonal,
          personalDetail: updatedPersonal,
          summery: parsed.summery || parsed.summary || prev?.summery,
          experience: parsed.experience && parsed.experience.length ? parsed.experience : prev?.experience,
          education: parsed.education && parsed.education.length ? parsed.education : prev?.education,
          skills: parsed.skills && parsed.skills.length ? parsed.skills : prev?.skills,
          projects: parsed.projects && parsed.projects.length ? parsed.projects : prev?.projects,
        }));

        if (enabledNext) enabledNext(false);
        if (onAutosave) onAutosave(updatedPersonal);

        toast.success('Successfully imported and formatted career details from LinkedIn URL!');
      } else {
        throw new Error(data.error || 'Failed to fetch LinkedIn details.');
      }
    } catch (err) {
      console.error('LinkedIn URL fetch error:', err);
      toast.error(err.message || 'Failed to fetch profile details from LinkedIn.');
    } finally {
      setFetchingLinkedin(false);
    }
  };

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
        profilePhoto: resumeInfo.profilePhoto || resumeInfo.userPhoto || '',
        linkedin: resumeInfo.linkedin || '',
        github: resumeInfo.github || '',
        portfolio: resumeInfo.portfolio || '',
        otherLink: resumeInfo.otherLink || '',
      });
    }
  }, [resumeInfo]);

  const updatePhotoValue = (photoUrl) => {
    if (enabledNext) enabledNext(false);
    const updated = {
      ...formData,
      profilePhoto: photoUrl,
      userPhoto: photoUrl,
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

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be smaller than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result;
      if (typeof result === 'string') {
        updatePhotoValue(result);
        toast.success('Photo uploaded successfully!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e) => {
    if (enabledNext) enabledNext(false);
    const { name, value } = e.target;

    const updated = {
      ...formData,
      [name]: value,
      ...(name === 'profilePhoto' ? { userPhoto: value } : {}),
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

          {/* Profile Photo Uploader Card */}
          <div className="col-span-1 sm:col-span-2 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-primary" /> Profile Photo / Headshot
                </label>
                <p className="text-[11px] text-slate-500">
                  Upload & crop your headshot for photo-supported resume templates (PNG, JPG, WEBP, max 5MB).
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {formData.profilePhoto && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCropModalOpen(true)}
                    className="h-7 text-[11px] font-semibold text-primary border-primary/30 hover:bg-primary/10 gap-1"
                  >
                    <Crop className="w-3 h-3" /> Crop & Frame
                  </Button>
                )}
                {formData.profilePhoto && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updatePhotoValue('')}
                    className="h-7 text-[11px] text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <X className="w-3 h-3 mr-1" /> Remove
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
              {/* Thumbnail Preview */}
              <button
                type="button"
                onClick={() => setCropModalOpen(true)}
                title="Click to crop & adjust photo"
                className="relative group w-20 h-20 rounded-full border-2 border-primary/20 overflow-hidden bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 shadow-xs cursor-pointer hover:border-primary transition-colors"
              >
                {formData.profilePhoto ? (
                  <>
                    <img
                      src={formData.profilePhoto}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                      <Crop className="w-4 h-4" />
                    </div>
                  </>
                ) : (
                  <User className="w-8 h-8 text-slate-400" />
                )}
              </button>

              {/* Upload & URL Controls */}
              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:bg-primary/90 transition-colors shadow-2xs">
                    <Upload className="w-3.5 h-3.5" /> Upload File
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setCropModalOpen(true)}
                    className="text-xs h-8 gap-1"
                  >
                    <Crop className="w-3.5 h-3.5 text-primary" /> Image Cropper Tool
                  </Button>
                </div>

                <Input
                  name="profilePhoto"
                  value={formData.profilePhoto}
                  onChange={handleInputChange}
                  placeholder="https://example.com/headshot.jpg or base64 data..."
                  className="text-xs h-8"
                />
              </div>
            </div>
          </div>

          <ImageCropPreviewModal
            open={cropModalOpen}
            onClose={() => setCropModalOpen(false)}
            initialImageSrc={formData.profilePhoto}
            onCropComplete={(croppedDataUrl) => updatePhotoValue(croppedDataUrl)}
          />

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                LinkedIn Profile URL
              </label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleFetchLinkedin}
                disabled={fetchingLinkedin || !formData.linkedin?.trim()}
                className="h-6 text-[11px] text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 gap-1 px-2"
              >
                {fetchingLinkedin ? (
                  <LoaderCircle className="h-3 w-3 animate-spin text-sky-600" />
                ) : (
                  <Sparkles className="h-3 w-3 text-sky-600" />
                )}
                Fetch & Auto-Fill Profile
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                name="linkedin"
                value={formData.linkedin}
                onChange={handleInputChange}
                placeholder="https://linkedin.com/in/username"
                className="text-xs"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleFetchLinkedin}
                disabled={fetchingLinkedin || !formData.linkedin?.trim()}
                className="shrink-0 border-sky-200 hover:border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 gap-1.5 text-xs"
              >
                {fetchingLinkedin ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                )}
                Import Career Data
              </Button>
            </div>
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
