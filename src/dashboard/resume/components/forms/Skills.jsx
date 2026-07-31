import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, Trash2, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

function Skills({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [skillsList, setSkillsList] = useState([]);

  useEffect(() => {
    const list = resumeInfo?.skills || [];
    setSkillsList(
      list.map((item) => {
        if (typeof item === 'string') {
          return { id: uuidv4(), name: item, rating: 4, level: 'Advanced' };
        }
        return {
          id: item.id || uuidv4(),
          name: item.name || '',
          rating: item.rating || 0,
          level: item.level || 'Intermediate',
        };
      })
    );
  }, []);

  const updateSkillsState = (newList) => {
    setSkillsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      skills: newList,
    }));

    if (onAutosave) {
      onAutosave({ skills: newList });
    }
  };

  const handleChange = (index, field, value) => {
    const newEntries = [...skillsList];
    newEntries[index][field] = value;
    updateSkillsState(newEntries);
  };

  const addNewSkill = () => {
    const newList = [
      ...skillsList,
      {
        id: uuidv4(),
        name: '',
        rating: 4,
        level: 'Intermediate',
      },
    ];
    updateSkillsState(newList);
  };

  const removeSkill = (index) => {
    const newList = skillsList.filter((_, i) => i !== index);
    updateSkillsState(newList);
  };

  const moveSkill = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= skillsList.length) return;
    const newList = [...skillsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    updateSkillsState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        skills: skillsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Skills saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save skills.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Skills & Competencies</h2>
        <p className="text-xs text-slate-500">Highlight your core technical, domain, and soft skills</p>
      </div>

      <div className="space-y-3">
        {skillsList.map((item, index) => (
          <div
            key={item.id || index}
            className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="flex-1 w-full">
              <Input
                value={item.name}
                onChange={(e) => handleChange(index, 'name', e.target.value)}
                placeholder="e.g. React.js, Python, Project Management"
              />
            </div>

            <div className="w-full sm:w-36">
              <select
                className="w-full h-9 px-2 text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                value={item.level || 'Intermediate'}
                onChange={(e) => handleChange(index, 'level', e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>

            <div className="w-full sm:w-32 flex items-center gap-2">
              <input
                type="range"
                min="1"
                max="5"
                value={item.rating || 3}
                onChange={(e) => handleChange(index, 'rating', Number(e.target.value))}
                className="w-full accent-primary"
              />
              <span className="text-xs font-semibold text-slate-500 w-4">{item.rating}/5</span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === 0}
                onClick={() => moveSkill(index, -1)}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === skillsList.length - 1}
                onClick={() => moveSkill(index, 1)}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-red-500 hover:text-red-700"
                onClick={() => removeSkill(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addNewSkill} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Skill
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Skills'}
        </Button>
      </div>
    </div>
  );
}

export default Skills;
