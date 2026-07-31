import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import RichTextEditor from '../RichTextEditor';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, ChevronUp, ChevronDown, Trash2, Plus, GripVertical } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { v4 as uuidv4 } from 'uuid';

function Experience({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [experienceList, setExperienceList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.experience || resumeInfo?.Experience || [];
    setExperienceList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        title: item.title || '',
        companyName: item.companyName || item.company || '',
        city: item.city || '',
        state: item.state || item.country || '',
        startDate: item.startDate || '',
        endDate: item.endDate || '',
        currentlyWorking: item.currentlyWorking || false,
        workSummery: item.workSummery || item.description || '',
      }))
    );
  }, []);

  const updateExperienceState = (newList) => {
    setExperienceList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      experience: newList,
      Experience: newList,
    }));

    if (onAutosave) {
      onAutosave({ experience: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...experienceList];
    const { name, value, type, checked } = event.target;
    newEntries[index][name] = type === 'checkbox' ? checked : value;
    if (name === 'currentlyWorking' && checked) {
      newEntries[index].endDate = '';
    }
    updateExperienceState(newEntries);
  };

  const handleRichTextEditor = (e, name, index) => {
    const newEntries = [...experienceList];
    newEntries[index][name] = e.target.value;
    updateExperienceState(newEntries);
  };

  const addNewExperience = () => {
    const newEntry = {
      id: uuidv4(),
      title: '',
      companyName: '',
      city: '',
      state: '',
      startDate: '',
      endDate: '',
      currentlyWorking: false,
      workSummery: '',
    };
    const newList = [...experienceList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateExperienceState(newList);
  };

  const removeExperience = (index) => {
    if (experienceList.length === 1) {
      toast.info('At least one experience entry is recommended.');
    }
    const newList = experienceList.filter((_, i) => i !== index);
    updateExperienceState(newList);
  };

  const moveExperience = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= experienceList.length) return;
    const newList = [...experienceList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateExperienceState(newList);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(experienceList);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setExpandedIndex(result.destination.index);
    updateExperienceState(items);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        experience: experienceList,
        Experience: experienceList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Experience details saved!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save experience details.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Professional Experience</h2>
        <p className="text-xs text-slate-500">List your employment history starting with your most recent position. Drag handle to reorder entries.</p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="experience-droppable">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {experienceList.map((item, index) => {
                const isExpanded = expandedIndex === index;
                const itemId = item.id || `exp-${index}`;

                return (
                  <Draggable key={itemId} draggableId={itemId} index={index}>
                    {(providedDraggable, snapshot) => (
                      <div
                        ref={providedDraggable.innerRef}
                        {...providedDraggable.draggableProps}
                        className={`border rounded-lg overflow-hidden transition-all ${
                          snapshot.isDragging
                            ? 'border-primary shadow-lg bg-white dark:bg-slate-900 ring-2 ring-primary/20'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30'
                        }`}
                      >
                        {/* Entry Header Bar */}
                        <div
                          className="p-3 bg-slate-100 dark:bg-slate-800 flex items-center justify-between cursor-pointer select-none"
                          onClick={() => setExpandedIndex(isExpanded ? -1 : index)}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              {...providedDraggable.dragHandleProps}
                              className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                              onClick={(e) => e.stopPropagation()}
                              title="Drag to reorder entry"
                            >
                              <GripVertical className="h-4 w-4 text-slate-400 hover:text-primary" />
                            </div>
                            <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                              {item.title || item.companyName ? `${item.title || 'Untitled'} at ${item.companyName || 'Company'}` : `Experience #${index + 1}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === 0}
                              onClick={() => moveExperience(index, -1)}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === experienceList.length - 1}
                              onClick={() => moveExperience(index, 1)}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-700"
                              onClick={() => removeExperience(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Form Body */}
                        {isExpanded && (
                          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Position Title *</label>
                              <Input
                                name="title"
                                value={item.title}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Senior Frontend Engineer"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
                              <Input
                                name="companyName"
                                value={item.companyName}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Acme Corp"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">City</label>
                              <Input
                                name="city"
                                value={item.city}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. New York"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">State / Country</label>
                              <Input
                                name="state"
                                value={item.state}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. NY, USA"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Start Date</label>
                              <Input
                                type="date"
                                name="startDate"
                                value={item.startDate}
                                onChange={(e) => handleChange(index, e)}
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">End Date</label>
                              <Input
                                type="date"
                                name="endDate"
                                disabled={item.currentlyWorking}
                                value={item.endDate}
                                onChange={(e) => handleChange(index, e)}
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2 flex items-center gap-2 py-1">
                              <input
                                type="checkbox"
                                id={`currentlyWorking-${index}`}
                                name="currentlyWorking"
                                checked={item.currentlyWorking}
                                onChange={(e) => handleChange(index, e)}
                                className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                              />
                              <label htmlFor={`currentlyWorking-${index}`} className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                                I currently work in this role
                              </label>
                            </div>

                            <div className="col-span-1 sm:col-span-2">
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                                Responsibilities & Key Accomplishments
                              </label>
                              <RichTextEditor
                                index={index}
                                defaultValue={item.workSummery}
                                onRichTextEditorChange={(event) => handleRichTextEditor(event, 'workSummery', index)}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" type="button" onClick={addNewExperience} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Experience
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Experience'}
        </Button>
      </div>
    </div>
  );
}

export default Experience;
