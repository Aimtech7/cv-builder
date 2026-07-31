import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, ChevronUp, ChevronDown, Trash2, Plus, GripVertical } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function Certifications({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [certificationsList, setCertificationsList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.certifications || [];
    setCertificationsList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        name: item.name || '',
        issuer: item.issuer || '',
        issueDate: item.issueDate || '',
        expiryDate: item.expiryDate || '',
        doesNotExpire: item.doesNotExpire || false,
        credentialId: item.credentialId || '',
        credentialUrl: item.credentialUrl || '',
      }))
    );
  }, []);

  const updateCertsState = (newList) => {
    setCertificationsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      certifications: newList,
    }));

    if (onAutosave) {
      onAutosave({ certifications: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...certificationsList];
    const { name, value, type, checked } = event.target;
    newEntries[index][name] = type === 'checkbox' ? checked : value;
    if (name === 'doesNotExpire' && checked) {
      newEntries[index].expiryDate = '';
    }
    updateCertsState(newEntries);
  };

  const addNewCert = () => {
    const newEntry = {
      id: uuidv4(),
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      doesNotExpire: false,
      credentialId: '',
      credentialUrl: '',
    };
    const newList = [...certificationsList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateCertsState(newList);
  };

  const removeCert = (index) => {
    const newList = certificationsList.filter((_, i) => i !== index);
    updateCertsState(newList);
  };

  const moveCert = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= certificationsList.length) return;
    const newList = [...certificationsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateCertsState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        certifications: certificationsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Certifications saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save certifications.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Certifications & Licenses</h2>
        <p className="text-xs text-slate-500">Add industry certifications, credentials, or licenses</p>
      </div>

      <div className="space-y-4">
        {certificationsList.map((item, index) => {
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
                    {item.name || `Certification #${index + 1}`}
                  </span>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={index === 0}
                    onClick={() => moveCert(index, -1)}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={index === certificationsList.length - 1}
                    onClick={() => moveCert(index, 1)}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-red-500 hover:text-red-700"
                    onClick={() => removeCert(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Certification Name *</label>
                    <Input
                      name="name"
                      value={item.name}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. AWS Certified Solutions Architect"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Issuing Organization</label>
                    <Input
                      name="issuer"
                      value={item.issuer}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. Amazon Web Services"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Issue Date</label>
                    <Input
                      type="date"
                      name="issueDate"
                      value={item.issueDate}
                      onChange={(e) => handleChange(index, e)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Expiration Date</label>
                    <Input
                      type="date"
                      name="expiryDate"
                      disabled={item.doesNotExpire}
                      value={item.expiryDate}
                      onChange={(e) => handleChange(index, e)}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2 flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id={`doesNotExpire-${index}`}
                      name="doesNotExpire"
                      checked={item.doesNotExpire}
                      onChange={(e) => handleChange(index, e)}
                      className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                    />
                    <label htmlFor={`doesNotExpire-${index}`} className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                      This certification does not expire
                    </label>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Credential ID</label>
                    <Input
                      name="credentialId"
                      value={item.credentialId}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. AWS-1234567"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Verification URL</label>
                    <Input
                      name="credentialUrl"
                      value={item.credentialUrl}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="https://credly.com/badges/..."
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addNewCert} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Certification
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Certifications'}
        </Button>
      </div>
    </div>
  );
}

export default Certifications;
