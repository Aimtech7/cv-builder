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

function Projects({ enabledNext, onAutosave }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [projectsList, setProjectsList] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const list = resumeInfo?.projects || [];
    setProjectsList(
      list.map((item) => ({
        id: item.id || uuidv4(),
        title: item.title || '',
        role: item.role || '',
        techStack: item.techStack || item.technologies || '',
        projectUrl: item.projectUrl || item.link || '',
        repoUrl: item.repoUrl || '',
        startDate: item.startDate || '',
        endDate: item.endDate || '',
        description: item.description || '',
      }))
    );
  }, []);

  const updateProjectsState = (newList) => {
    setProjectsList(newList);
    if (enabledNext) enabledNext(false);

    setResumeInfo((prev) => ({
      ...prev,
      projects: newList,
    }));

    if (onAutosave) {
      onAutosave({ projects: newList });
    }
  };

  const handleChange = (index, event) => {
    const newEntries = [...projectsList];
    const { name, value } = event.target;
    newEntries[index][name] = value;
    updateProjectsState(newEntries);
  };

  const addNewProject = () => {
    const newEntry = {
      id: uuidv4(),
      title: '',
      role: '',
      techStack: '',
      projectUrl: '',
      repoUrl: '',
      startDate: '',
      endDate: '',
      description: '',
    };
    const newList = [...projectsList, newEntry];
    setExpandedIndex(newList.length - 1);
    updateProjectsState(newList);
  };

  const removeProject = (index) => {
    const newList = projectsList.filter((_, i) => i !== index);
    updateProjectsState(newList);
  };

  const moveProject = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= projectsList.length) return;
    const newList = [...projectsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIdx, 0, moved);
    setExpandedIndex(targetIdx);
    updateProjectsState(newList);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(projectsList);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setExpandedIndex(result.destination.index);
    updateProjectsState(items);
  };

  const onSave = (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const data = {
      data: {
        projects: projectsList,
      },
    };

    GlobalApi.UpdateResumeDetail(params?.resumeId, data)
      .then(() => {
        if (enabledNext) enabledNext(true);
        toast.success('Projects saved successfully!');
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to save projects.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="p-5 shadow-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-primary border-t-4 space-y-4">
      <div>
        <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Projects</h2>
        <p className="text-xs text-slate-500">Add personal, open-source, or client projects that demonstrate your work. Drag handle to reorder entries.</p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="projects-droppable">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {projectsList.map((item, index) => {
                const isExpanded = expandedIndex === index;
                const itemId = item.id || `proj-${index}`;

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
                              {item.title || `Project #${index + 1}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === 0}
                              onClick={() => moveProject(index, -1)}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === projectsList.length - 1}
                              onClick={() => moveProject(index, 1)}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-700"
                              onClick={() => removeProject(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Project Title *</label>
                              <Input
                                name="title"
                                value={item.title}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. AI Resume Builder SaaS"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Role</label>
                              <Input
                                name="role"
                                value={item.role}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. Lead Architect & Developer"
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2">
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Technologies Used</label>
                              <Input
                                name="techStack"
                                value={item.techStack}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="e.g. React, Node.js, Tailwind CSS, PostgreSQL"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Live Demo URL</label>
                              <Input
                                name="projectUrl"
                                value={item.projectUrl}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="https://myproject.com"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Repository URL</label>
                              <Input
                                name="repoUrl"
                                value={item.repoUrl}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="https://github.com/user/project"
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
                                value={item.endDate}
                                onChange={(e) => handleChange(index, e)}
                              />
                            </div>

                            <div className="col-span-1 sm:col-span-2">
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description & Achievements</label>
                                <AiRewriteModal
                                  currentText={item.description}
                                  onApply={(newText) => handleChange(index, { target: { name: 'description', value: newText } })}
                                  jobTitle={item.role || item.title}
                                  buttonText="AI Rewrite"
                                  buttonSize="xs"
                                />
                              </div>
                              <Textarea
                                name="description"
                                value={item.description}
                                onChange={(e) => handleChange(index, e)}
                                placeholder="Built a real-time web app serving 10,000+ monthly active users..."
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
        <Button variant="outline" type="button" onClick={addNewProject} className="text-xs gap-1">
          <Plus className="h-4 w-4" /> Add Project
        </Button>

        <Button onClick={onSave} disabled={loading} size="sm">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin mr-1" /> : 'Save Projects'}
        </Button>
      </div>
    </div>
  );
}

export default Projects;
