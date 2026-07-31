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
import AiRewriteModal from '../AiRewriteModal';

function Volunteer({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [volunteerList, setVolunteerList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.volunteer || [];
    setVolunteerList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        organization: item.organization || '',
        role: item.role || '',
        location: item.location || '',
        startDate: item.startDate || '',
        endDate: item.endDate || '',
        currentlyVolunteering: item.currentlyVolunteering || false,
        description: item.description || '',
      }))
    );
  }, []);

  const updateVolState = (newList) => {
    setVolunteerList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      volunteer: newList,
    }));

    if (onAutosave) {
      onAutosave({ volunteer: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...volunteerList];
    const { name, value, type, checked } = event.target;
    newEntries[index][name] = type === 'checkbox' ? checked : value;
    if (name === 'currentlyVolunteering' && checked) {
      newEntries[index].endDate = '';
    }
    updateVolState(newEntries);
  };

  const addNewVol = () => {
    const newEntry = {
      id: uuidv4(),
      organization: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      currentlyVolunteering: false,
      description: '',
    };
    const newList = [...volunteerList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateVolState(newList);
  };

  const removeVol = (index) => {
    const newList = volunteerList.filter((_, i) => i !== index);
    updateVolState(newList);
  };

  const moveVol = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= volunteerList.length) return;
    const newList = [...volunteerList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateVolState(newList);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(volunteerList);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setExpandedIndex(result.destination.index);
    updateVolState(items);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        volunteer: volunteerList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Volunteer work saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save volunteer work.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Volunteer Work</h2>
        <p className="text-xs text-slate-500">Include community contributions, non-profit or pro-bono activities. Drag handle to reorder entries.</p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="volunteer-droppable">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {volunteerList.map((item, index) => {
                const isExpanded = expandedIndex === index;
                const itemId = item.id || `vol-${index}`;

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
                              {item.role || item.organization ? `${item.role || 'Role'} at ${item.organization || 'Organization'}` : `Volunteer Entry #${index + 1}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === 0}
                              onClick={() => moveVol(index, -1)}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === volunteerList.length - 1}
                              onClick={() => moveVol(index, 1)}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-700"
                              onClick={() => removeVol(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Role / Title *</label>
                              <Input
                                name="role"
                                value={item.role}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Technical Mentor"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Organization Name *</label>
                              <Input
                                name="organization"
                                value={item.organization}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Code for America"
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2">
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location</label>
                              <Input
                                name="location"
                                value={item.location}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. San Francisco, CA"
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
                                disabled={item.currentlyVolunteering}
                                value={item.endDate}
                                onChange={(e) => handleChange(index, e)}
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2 flex items-center gap-2 py-1">
                              <input
                                type="checkbox"
                                id={`currentlyVolunteering-${index}`}
                                name="currentlyVolunteering"
                                checked={item.currentlyVolunteering}
                                onChange={(e) => handleChange(index, e)}
                                className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                              />
                              <label htmlFor={`currentlyVolunteering-${index}`} className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                                I am currently volunteering in this role
                              </label>
                            </div>

                            <div className="col-span-1 sm:col-span-2">
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description & Impact</label>
                                <AiRewriteModal
                                  currentText={item.description}
                                  onApply={(newText) => handleChange(index, { target: { name: 'description', value: newText } })}
                                  jobTitle={item.role}
                                  company={item.organization}
                                  buttonText="AI Rewrite"
                                  buttonSize="xs"
                                />
                              </div>
                              <Textarea
                                name="description"
                                value={item.description}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="Mentored 20+ students in basic web development skills..."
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
        <Button variant="outline" type="button" onClick={addNewVol} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Volunteer Work
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Volunteer Work'}
        </Button>
      </div>
    </div>
  );
}

export default Volunteer;
