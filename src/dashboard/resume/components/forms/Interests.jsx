import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, Trash2, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function Interests({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [interestsList, setInterestsList] = useState([]);

  useEffect(() => {
    const list = resumeInfo?.interests || [];
    setInterestsList(
      list.map((item) => {
        if (typeof item === 'string') return { id: uuidv4(), name: item };
        return { id: item.id || uuidv4(), name: item.name || '' };
      })
    );
  }, []);

  const updateInterestsState = (newList) => {
    setInterestsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      interests: newList,
    }));

    if (onAutosave) {
      onAutosave({ interests: newList });
    }
  };

  const handleChange = (index, value) => {
    const newEntries = [...interestsList];
    newEntries[index].name = value;
    updateInterestsState(newEntries);
  };

  const addNewInterest = () => {
    const newList = [...interestsList, { id: uuidv4(), name: '' }];
    updateInterestsState(newList);
  };

  const removeInterest = (index) => {
    const newList = interestsList.filter((_, i) => i !== index);
    updateInterestsState(newList);
  };

  const moveInterest = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= interestsList.length) return;
    const newList = [...interestsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    updateInterestsState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        interests: interestsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Interests saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save interests.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Interests & Hobbies</h2>
        <p className="text-xs text-slate-500">Mention personal pursuits that round out your professional persona</p>
      </div>

      <div className="space-y-3">
        {interestsList.map((item, index) => (
          <div
            key={item.id || index}
            className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 flex items-center gap-3"
          >
            <div className="flex-1">
              <Input
                value={item.name}
                onChange={(e) => handleChange(index, e.target.value)}
                placeholder="e.g. Marathon Running, Open Source Contributing, Chess"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === 0}
                onClick={() => moveInterest(index, -1)}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === interestsList.length - 1}
                onClick={() => moveInterest(index, 1)}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-red-500 hover:text-red-700"
                onClick={() => removeInterest(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addNewInterest} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Interest
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Interests'}
        </Button>
      </div>
    </div>
  );
}

export default Interests;
