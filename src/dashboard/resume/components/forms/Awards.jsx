import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, ChevronUp, ChevronDown, Trash2, Plus, GripVertical } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function Awards({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [awardsList, setAwardsList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.awards || [];
    setAwardsList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        title: item.title || '',
        issuer: item.issuer || '',
        date: item.date || '',
        description: item.description || '',
      }))
    );
  }, []);

  const updateAwardsState = (newList) => {
    setAwardsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      awards: newList,
    }));

    if (onAutosave) {
      onAutosave({ awards: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...awardsList];
    const { name, value } = event.target;
    newEntries[index][name] = value;
    updateAwardsState(newEntries);
  };

  const addNewAward = () => {
    const newEntry = {
      id: uuidv4(),
      title: '',
      issuer: '',
      date: '',
      description: '',
    };
    const newList = [...awardsList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateAwardsState(newList);
  };

  const removeAward = (index) => {
    const newList = awardsList.filter((_, i) => i !== index);
    updateAwardsState(newList);
  };

  const moveAward = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= awardsList.length) return;
    const newList = [...awardsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateAwardsState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        awards: awardsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Awards saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save awards.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Awards & Honors</h2>
        <p className="text-xs text-slate-500">Showcase recognition, honors, or competition wins</p>
      </div>

      <div className="space-y-4">
        {awardsList.map((item, index) => {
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
                    {item.title || `Award #${index + 1}`}
                  </span>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={index === 0}
                    onClick={() => moveAward(index, -1)}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={index === awardsList.length - 1}
                    onClick={() => moveAward(index, 1)}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-red-500 hover:text-red-700"
                    onClick={() => removeAward(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Award Title *</label>
                    <Input
                      name="title"
                      value={item.title}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. Employee of the Year"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Presenter / Organization</label>
                    <Input
                      name="issuer"
                      value={item.issuer}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. TechCorp Inc."
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date Received</label>
                    <Input
                      type="date"
                      name="date"
                      value={item.date}
                      onChange={(e) => handleChange(index, e)}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description (Optional)</label>
                    <Textarea
                      name="description"
                      value={item.description}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="Awarded for outstanding technical contribution..."
                      rows={2}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addNewAward} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Award
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Awards'}
        </Button>
      </div>
    </div>
  );
}

export default Awards;
