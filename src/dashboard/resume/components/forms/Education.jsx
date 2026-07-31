import React, { useContext, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { useParams } from 'react-router-dom';
import GlobalApi from '../../../../../service/GlobalApi';
import { toast } from 'sonner';
import { LoaderCircle, ChevronUp, ChevronDown, Trash2, Plus, GripVertical } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { v4 as uuidv4 } from 'uuid';

function Education({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [educationalList, setEducationalList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.education || [];
    setEducationalList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        universityName: item.universityName || item.institution || '',
        degree: item.degree || '',
        major: item.major || item.fieldOfStudy || '',
        startDate: item.startDate || '',
        endDate: item.endDate || '',
        currentlyStudying: item.currentlyStudying || false,
        grade: item.grade || item.gpa || '',
        description: item.description || '',
        city: item.city || '',
        country: item.country || '',
      }))
    );
  }, []);

  const updateEducationState = (newList) => {
    setEducationalList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      education: newList,
    }));

    if (onAutosave) {
      onAutosave({ education: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...educationalList];
    const { name, value, type, checked } = event.target;
    newEntries[index][name] = type === 'checkbox' ? checked : value;
    if (name === 'currentlyStudying' && checked) {
      newEntries[index].endDate = '';
    }
    updateEducationState(newEntries);
  };

  const addNewEducation = () => {
    const newEntry = {
      id: uuidv4(),
      universityName: '',
      degree: '',
      major: '',
      startDate: '',
      endDate: '',
      currentlyStudying: false,
      grade: '',
      description: '',
      city: '',
      country: '',
    };
    const newList = [...educationalList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateEducationState(newList);
  };

  const removeEducation = (index) => {
    const newList = educationalList.filter((_, i) => i !== index);
    updateEducationState(newList);
  };

  const moveEducation = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= educationalList.length) return;
    const newList = [...educationalList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateEducationState(newList);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(educationalList);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setExpandedIndex(result.destination.index);
    updateEducationState(items);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        education: educationalList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Education details saved!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save education details.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Education & Qualifications</h2>
        <p className="text-xs text-slate-500">List your academic degrees, certifications, or formal education. Drag handle to reorder entries.</p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="education-droppable">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {educationalList.map((item, index) => {
                const isExpanded = expandedIndex === index;
                const itemId = item.id || `edu-${index}`;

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
                              {item.universityName ? `${item.degree || 'Degree'} at ${item.universityName}` : `Education #${index + 1}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === 0}
                              onClick={() => moveEducation(index, -1)}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === educationalList.length - 1}
                              onClick={() => moveEducation(index, 1)}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-700"
                              onClick={() => removeEducation(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                            <div className="col-span-1 sm:col-span-2">
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">University / Institution *</label>
                              <Input
                                name="universityName"
                                value={item.universityName}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Stanford University"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Degree / Qualification *</label>
                              <Input
                                name="degree"
                                value={item.degree}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Bachelor of Science"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Field of Study / Major</label>
                              <Input
                                name="major"
                                value={item.major}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Computer Science"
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
                                disabled={item.currentlyStudying}
                                value={item.endDate}
                                onChange={(e) => handleChange(index, e)}
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2 flex items-center gap-2 py-1">
                              <input
                                type="checkbox"
                                id={`currentlyStudying-${index}`}
                                name="currentlyStudying"
                                checked={item.currentlyStudying}
                                onChange={(e) => handleChange(index, e)}
                                className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                              />
                              <label htmlFor={`currentlyStudying-${index}`} className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                                I am currently studying here
                              </label>
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Grade / GPA</label>
                              <Input
                                name="grade"
                                value={item.grade}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. 3.8 / 4.0 or First Class Honors"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">City & Country</label>
                              <Input
                                name="city"
                                value={item.city}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Stanford, CA"
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2">
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description / Key Modules (Optional)</label>
                              <Textarea
                                name="description"
                                value={item.description}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Relevant coursework: Data Structures, Algorithms, Distributed Systems..."
                                rows={3}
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
        <Button variant="outline" type="button" onClick={addNewEducation} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Education
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Education'}
        </Button>
      </div>
    </div>
  );
}

export default Education;
