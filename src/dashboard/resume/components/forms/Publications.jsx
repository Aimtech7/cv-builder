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

function Publications({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [publicationsList, setPublicationsList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.publications || [];
    setPublicationsList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        title: item.title || '',
        publisher: item.publisher || '',
        publicationDate: item.publicationDate || item.date || '',
        url: item.url || '',
        description: item.description || '',
      }))
    );
  }, []);

  const updatePubState = (newList) => {
    setPublicationsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      publications: newList,
    }));

    if (onAutosave) {
      onAutosave({ publications: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...publicationsList];
    const { name, value } = event.target;
    newEntries[index][name] = value;
    updatePubState(newEntries);
  };

  const addNewPub = () => {
    const newEntry = {
      id: uuidv4(),
      title: '',
      publisher: '',
      publicationDate: '',
      url: '',
      description: '',
    };
    const newList = [...publicationsList, newEntry];
    setExpandedIndex(newList.length - 1);
    updatePubState(newList);
  };

  const removePub = (index) => {
    const newList = publicationsList.filter((_, i) => i !== index);
    updatePubState(newList);
  };

  const movePub = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= publicationsList.length) return;
    const newList = [...publicationsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updatePubState(newList);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        publications: publicationsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Publications saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save publications.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Publications & Articles</h2>
        <p className="text-xs text-slate-500">List books, research papers, journals, or tech blog posts</p>
      </div>

      <div className="space-y-4">
        {publicationsList.map((item, index) => {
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
                    {item.title || `Publication #${index + 1}`}
                  </span>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={index === 0}
                    onClick={() => movePub(index, -1)}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={index === publicationsList.length - 1}
                    onClick={() => movePub(index, 1)}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-red-500 hover:text-red-700"
                    onClick={() => removePub(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                  <div className="col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Publication Title *</label>
                    <Input
                      name="title"
                      value={item.title}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. Scaling Distributed Microservices in Node.js"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Publisher / Conference</label>
                    <Input
                      name="publisher"
                      value={item.publisher}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="e.g. IEEE / O'Reilly / Medium"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Publication Date</label>
                    <Input
                      type="date"
                      name="publicationDate"
                      value={item.publicationDate}
                      onChange={(e) => handleChange(index, e)}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Publication Link / DOI URL</label>
                    <Input
                      name="url"
                      value={item.url}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="https://doi.org/..."
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Summary / Abstract</label>
                    <Textarea
                      name="description"
                      value={item.description}
                      onChange={(e) => handleChange(index, e)}
                      placeholder="Brief summary of the publication..."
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
        <Button variant="outline" type="button" onClick={addNewPub} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Publication
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Publications'}
        </Button>
      </div>
    </div>
  );
}

export default Publications;
