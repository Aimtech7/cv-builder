import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, ChevronUp, ChevronDown, Trash2, Plus, GripVertical } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function References({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [referencesList, setReferencesList] = useState([]);
  const [availableUponRequest, setAvailableUponRequest] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.references || [];
    const textOnlyRef = list.find((r) => r.textOnly);
    if (textOnlyRef) {
      setAvailableUponRequest(true);
    }
    setReferencesList(
      list
        .filter((r) => !r.textOnly)
        .map((item) => ({
          id: item.id || uuidv4(),
          name: item.name || '',
          jobTitle: item.jobTitle || '',
          company: item.company || '',
          email: item.email || '',
          phone: item.phone || '',
          relationship: item.relationship || '',
        }))
    );
  }, []);

  const updateRefState = (newList, isUponRequest) => {
    setReferencesList(newList);
    setAvailableUponRequest(isUponRequest);
    if (enabledNext) enabledNext(false);

    const finalRefs = isUponRequest
      ? [{ id: 'text-only', textOnly: true, text: 'References available upon request.' }]
      : newList;

    setResumeInfo((prev) => ({
      ...prev,
      references: finalRefs,
    }));

    if (onAutosave) {
      onAutosave({ references: finalRefs });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...referencesList];
    const { name, value } = event.target;
    newEntries[index][name] = value;
    updateRefState(newEntries, availableUponRequest);
  };

  const toggleUponRequest = (checked) => {
    updateRefState(referencesList, checked);
  };

  const addNewRef = () => {
    const newEntry = {
      id: uuidv4(),
      name: '',
      jobTitle: '',
      company: '',
      email: '',
      phone: '',
      relationship: '',
    };
    const newList = [...referencesList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateRefState(newList, false);
  };

  const removeRef = (index) => {
    const newList = referencesList.filter((_, i) => i !== index);
    updateRefState(newList, availableUponRequest);
  };

  const moveRef = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= referencesList.length) return;
    const newList = [...referencesList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateRefState(newList, availableUponRequest);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const finalRefs = availableUponRequest
      ? [{ id: 'text-only', textOnly: true, text: 'References available upon request.' }]
      : referencesList;

    const data = {
      data: {
        references: finalRefs,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('References saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save references.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">References</h2>
        <p className="text-xs text-slate-500">Provide contact details for professional referees</p>
      </div>

      <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
        <input
          type="checkbox"
          id="availableUponRequestToggle"
          checked={availableUponRequest}
          onChange={(e) => toggleUponRequest(e.target.checked)}
          className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
        />
        <label htmlFor="availableUponRequestToggle" className="text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
          Show &quot;References available upon request&quot; instead of listing individuals
        </label>
      </div>

      {!availableUponRequest && (
        <div className="space-y-4">
          {referencesList.map((item, index) => {
            const isExpanded = expandedIndex === index;

            return (
              <div
                key={item.id || index}
                className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 dark:bg-slate-800/30 transition-all"
              >
                <div
                  className="p-3 bg-slate-100 dark:bg-slate-800 flex items-center justify-between cursor-pointer select-none"
                  onClick={() => setExpandedIndex(isExpanded ? -1 : index)}
                >
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-slate-400" />
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                      {item.name || `Reference #${index + 1}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={index === 0}
                      onClick={() => moveRef(index, -1)}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={index === referencesList.length - 1}
                      onClick={() => moveRef(index, 1)}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-red-500 hover:text-red-700"
                      onClick={() => removeRef(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Name *</label>
                      <Input
                        name="name"
                        value={item.name}
                        onChange={(e) => handleChange(index, e)}
                        placeholder="e.g. Jane Doe"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Job Title</label>
                      <Input
                        name="jobTitle"
                        value={item.jobTitle}
                        onChange={(e) => handleChange(index, e)}
                        placeholder="e.g. VP of Engineering"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company</label>
                      <Input
                        name="company"
                        value={item.company}
                        onChange={(e) => handleChange(index, e)}
                        placeholder="e.g. Google"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Relationship</label>
                      <Input
                        name="relationship"
                        value={item.relationship}
                        onChange={(e) => handleChange(index, e)}
                        placeholder="e.g. Former Engineering Manager"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email</label>
                      <Input
                        type="email"
                        name="email"
                        value={item.email}
                        onChange={(e) => handleChange(index, e)}
                        placeholder="janedoe@example.com"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone</label>
                      <Input
                        type="tel"
                        name="phone"
                        value={item.phone}
                        onChange={(e) => handleChange(index, e)}
                        placeholder="+1 (555) 019-2831"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex justify-between items-center pt-2">
        {!availableUponRequest ? (
          <Button variant="outline" type="button" onClick={addNewRef} className="text-xs gap-1">
            <Plus className="h-4 w-4" /> Add Reference
          </Button>
        ) : (
          <div />
        )}

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save References'}
        </Button>
      </div>
    </div>
  );
}

export default References;
