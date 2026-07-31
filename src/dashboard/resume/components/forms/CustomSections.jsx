import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, Trash2, Plus } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function CustomSections({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [customSectionsList, setCustomSectionsList] = useState([]);

  useEffect(() => {
    const list = resumeInfo?.customSections || [];
    setCustomSectionsList(
      list.map((sec) => ({
        id: sec.id || uuidv4(),
        sectionTitle: sec.sectionTitle || 'Custom Section',
        entries: (sec.entries || []).map((e) => ({
          id: e.id || uuidv4(),
          title: e.title || '',
          subtitle: e.subtitle || '',
          date: e.date || '',
          description: e.description || '',
        })),
      }))
    );
  }, []);

  const updateCustomState = (newList) => {
    setCustomSectionsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      customSections: newList,
    }));

    if (onAutosave) {
      onAutosave({ customSections: newList });
    }
  };

  const handleTitleChange = (secIdx, val) => {
    const newList = [...customSectionsList];
    newList[secIdx].sectionTitle = val;
    updateCustomState(newList);
  };

  const handleEntryChange = (secIdx, entryIdx, field, val) => {
    const newList = [...customSectionsList];
    newList[secIdx].entries[entryIdx][field] = val;
    updateCustomState(newList);
  };

  const addCustomSection = () => {
    const newSec = {
      id: uuidv4(),
      sectionTitle: 'New Custom Section',
      entries: [
        {
          id: uuidv4(),
          title: '',
          subtitle: '',
          date: '',
          description: '',
        },
      ],
    };
    const newList = [...customSectionsList, newSec];
    updateCustomState(newList);
  };

  const removeCustomSection = (secIdx) => {
    const newList = customSectionsList.filter((_, i) => i !== secIdx);
    updateCustomState(newList);
  };

  const addEntryToSection = (secIdx) => {
    const newList = [...customSectionsList];
    newList[secIdx].entries.push({
      id: uuidv4(),
      title: '',
      subtitle: '',
      date: '',
      description: '',
    });
    updateCustomState(newList);
  };

  const removeEntryFromSection = (secIdx, entryIdx) => {
    const newList = [...customSectionsList];
    newList[secIdx].entries = newList[secIdx].entries.filter((_, i) => i !== entryIdx);
    updateCustomState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        customSections: customSectionsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Custom sections saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save custom sections.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-6">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Custom Sections</h2>
        <p className="text-xs text-slate-500">Create bespoke resume sections tailored to your unique achievements</p>
      </div>

      {customSectionsList.length === 0 ? (
        <div className="p-6 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
          <p className="text-xs text-slate-500">No custom sections created yet.</p>
          <Button type="button" variant="outline" size="sm" onClick={addCustomSection}>
            <Plus className="h-4 w-4 mr-1" /> Add Your First Custom Section
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {customSectionsList.map((sec, secIdx) => (
            <div
              key={sec.id || secIdx}
              className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Section Title</label>
                  <Input
                    value={sec.sectionTitle}
                    onChange={(e) => handleTitleChange(secIdx, e.target.value)}
                    placeholder="e.g. Speaking Engagements / Patents / Highlights"
                    className="font-bold"
                  />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700 h-9 px-2"
                  onClick={() => removeCustomSection(secIdx)}
                >
                  <Trash2 className="h-4 w-4 mr-1" /> Remove Section
                </Button>
              </div>

              {/* Entries in Section */}
              <div className="space-y-3 pl-2 border-l-2 border-primary/30">
                {sec.entries.map((entry, entryIdx) => (
                  <div
                    key={entry.id || entryIdx}
                    className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-medium text-slate-600">Title / Header</label>
                        <Input
                          value={entry.title}
                          onChange={(e) => handleEntryChange(secIdx, entryIdx, 'title', e.target.value)}
                          placeholder="e.g. Keynote Speaker"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-slate-600">Subtitle / Organization</label>
                        <Input
                          value={entry.subtitle}
                          onChange={(e) => handleEntryChange(secIdx, entryIdx, 'subtitle', e.target.value)}
                          placeholder="e.g. React Summit 2025"
                        />
                      </div>

                      <div className="col-span-1 sm:col-span-2">
                        <label className="text-xs font-medium text-slate-600">Date / Period</label>
                        <Input
                          value={entry.date}
                          onChange={(e) => handleEntryChange(secIdx, entryIdx, 'date', e.target.value)}
                          placeholder="e.g. June 2025"
                        />
                      </div>

                      <div className="col-span-1 sm:col-span-2">
                        <label className="text-xs font-medium text-slate-600">Description</label>
                        <Textarea
                          value={entry.description}
                          onChange={(e) => handleEntryChange(secIdx, entryIdx, 'description', e.target.value)}
                          placeholder="Details..."
                          rows={2}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-red-500"
                        onClick={() => removeEntryFromSection(secIdx, entryIdx)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove Entry
                      </Button>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1"
                  onClick={() => addEntryToSection(secIdx)}
                >
                  <Plus className="h-3.5 w-3.5" /> Add Entry to {sec.sectionTitle || 'Section'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addCustomSection} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Another Custom Section
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Custom Sections'}
        </Button>
      </div>
    </div>
  );
}

export default CustomSections;
