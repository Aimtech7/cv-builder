import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, Trash2, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function Languages({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [languagesList, setLanguagesList] = useState([]);

  useEffect(() => {
    const list = resumeInfo?.languages || [];
    setLanguagesList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        name: item.name || item.language || '',
        proficiency: item.proficiency || 'Fluent',
      }))
    );
  }, []);

  const updateLanguagesState = (newList) => {
    setLanguagesList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      languages: newList,
    }));

    if (onAutosave) {
      onAutosave({ languages: newList });
    }
  };

  const handleChange = (index, field, value) => {
    const newEntries = [...languagesList];
    newEntries[index][field] = value;
    updateLanguagesState(newEntries);
  };

  const addNewLanguage = () => {
    const newList = [
      ...languagesList,
      {
        id: uuidv4(),
        name: '',
        proficiency: 'Professional Working',
      },
    ];
    updateLanguagesState(newList);
  };

  const removeLanguage = (index) => {
    const newList = languagesList.filter((_, i) => i !== index);
    updateLanguagesState(newList);
  };

  const moveLanguage = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= languagesList.length) return;
    const newList = [...languagesList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    updateLanguagesState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        languages: languagesList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Languages saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save languages.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Languages</h2>
        <p className="text-xs text-slate-500">List languages you speak and your proficiency level</p>
      </div>

      <div className="space-y-3">
        {languagesList.map((item, index) => (
          <div
            key={item.id || index}
            className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="flex-1 w-full">
              <Input
                value={item.name}
                onChange={(e) => handleChange(index, 'name', e.target.value)}
                placeholder="e.g. English, Spanish, French"
              />
            </div>

            <div className="w-full sm:w-48">
              <select
                className="w-full h-9 px-2 text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                value={item.proficiency}
                onChange={(e) => handleChange(index, 'proficiency', e.target.value)}
              >
                <option value="Native / Bilingual">Native / Bilingual</option>
                <option value="Fluent">Fluent</option>
                <option value="Professional Working">Professional Working</option>
                <option value="Conversational">Conversational</option>
                <option value="Elementary / Basic">Elementary / Basic</option>
              </select>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === 0}
                onClick={() => moveLanguage(index, -1)}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === languagesList.length - 1}
                onClick={() => moveLanguage(index, 1)}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-red-500 hover:text-red-700"
                onClick={() => removeLanguage(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addNewLanguage} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Language
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Languages'}
        </Button>
      </div>
    </div>
  );
}

export default Languages;
