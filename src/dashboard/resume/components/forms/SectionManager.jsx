import React, { useContext, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { DEFAULT_SECTION_ORDER, ALL_SECTION_NAMES, normalizeResumeData } from '@/lib/resumeModel';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Eye, EyeOff, GripVertical, ChevronUp, ChevronDown, RefreshCw } from 'lucide-react';
import GlobalApi from '../../../../../service/GlobalApi';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';

function SectionManager({ onAutosave, onSelectSection }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const normalized = normalizeResumeData(resumeInfo);

  const [sectionOrder, setSectionOrder] = useState(
    normalized.sectionOrder || DEFAULT_SECTION_ORDER
  );
  const [hiddenSections, setHiddenSections] = useState(
    normalized.hiddenSections || {}
  );
  const [loading, setLoading] = useState(false);

  const updateSectionConfig = (newOrder, newHidden) => {
    setSectionOrder(newOrder);
    setHiddenSections(newHidden);

    setResumeInfo((prev) => ({
      ...prev,
      sectionOrder: newOrder,
      hiddenSections: newHidden,
    }));

    if (onAutosave) {
      onAutosave({
        sectionOrder: newOrder,
        hiddenSections: newHidden,
      });
    }
  };

  const toggleSectionVisibility = (key) => {
    if (key === 'personalDetail') {
      toast.info('Personal details section cannot be hidden.');
      return;
    }
    const updatedHidden = {
      ...hiddenSections,
      [key]: !hiddenSections[key],
    };
    updateSectionConfig(sectionOrder, updatedHidden);
  };

  const moveSection = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sectionOrder.length) return;
    const newOrder = [...sectionOrder];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIdx, 0, moved);
    updateSectionConfig(newOrder, hiddenSections);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(sectionOrder);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    updateSectionConfig(items, hiddenSections);
  };

  const resetToDefault = () => {
    updateSectionConfig(DEFAULT_SECTION_ORDER, {});
    toast.success('Section order reset to default.');
  };

  const onSave = () => {
    setLoading(true);
    const data = {
      data: {
        sectionOrder,
        hiddenSections,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        toast.success('Section arrangement saved!');
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to save section layout.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Section Manager</h2>
          <p className="text-xs text-slate-500">Reorder or toggle visibility for any section on your resume</p>
        </div>
        <Button variant="ghost" size="sm" onClick={resetToDefault} className="text-xs gap-1">
          <RefreshCw className="h-3.5 w-3.5" /> Reset Order
        </Button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="sections-list">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-2 max-h-[460px] overflow-y-auto pr-1"
            >
              {sectionOrder.map((key, index) => {
                const isHidden = hiddenSections[key] === true;
                const name = ALL_SECTION_NAMES[key] || key;

                return (
                  <Draggable key={key} draggableId={key} index={index}>
                    {(providedDraggable, snapshot) => (
                      <div
                        ref={providedDraggable.innerRef}
                        {...providedDraggable.draggableProps}
                        className={`p-3 rounded-lg border flex items-center justify-between transition-all select-none ${
                          snapshot.isDragging
                            ? 'bg-primary/10 border-primary shadow-md'
                            : isHidden
                            ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                            : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            {...providedDraggable.dragHandleProps}
                            className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                          >
                            <GripVertical className="h-4 w-4 text-slate-400" />
                          </div>

                          <div className="flex flex-col">
                            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                              {name}
                            </span>
                            {isHidden && (
                              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                                Hidden from preview & PDF
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {onSelectSection && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-[11px] h-7 px-2"
                              onClick={() => onSelectSection(key)}
                            >
                              Edit
                            </Button>
                          )}

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            disabled={index === 0}
                            onClick={() => moveSection(index, -1)}
                          >
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            disabled={index === sectionOrder.length - 1}
                            onClick={() => moveSection(index, 1)}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className={`h-7 w-7 ${
                              isHidden ? 'text-slate-400' : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                            onClick={() => toggleSectionVisibility(key)}
                          >
                            {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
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

      <div className="pt-2 flex justify-end">
        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? 'Saving...' : 'Save Section Arrangement'}
        </Button>
      </div>
    </div>
  );
}

export default SectionManager;
