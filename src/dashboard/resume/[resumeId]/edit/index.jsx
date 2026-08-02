import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import FormSection from '../../components/FormSection';
import ResumePreview from '../../components/ResumePreview';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import GlobalApi from '../../../../../service/GlobalApi';
import { calculateResumeCompletion, normalizeResumeData } from '@/lib/resumeModel';
import {
  saveCVToLocalStorage,
  loadCVFromLocalStorage,
  clearCVFromLocalStorage,
  formatSavedTime,
} from '@/lib/autoSaveStorage';
import { printResume } from '@/lib/printUtils';
import TemplateSelectorModal from '@/templates/TemplateSelectorModal';
import SendResumeEmailModal from '@/components/modals/SendResumeEmailModal';
import ExportToLinkedInModal from '@/components/modals/ExportToLinkedInModal';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  HardDrive,
  RotateCcw,
  Eye,
  Edit3,
  Printer,
  LayoutTemplate,
  ExternalLink,
  Mail,
  Linkedin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

function EditResume() {
  const { resumeId } = useParams();
  const [resumeInfo, setResumeInfo] = useState();
  const [localSaveStatus, setLocalSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'restored'
  const [lastLocalSaveTime, setLastLocalSaveTime] = useState(null);
  const [isLoadedFromLocal, setIsLoadedFromLocal] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [openTemplateModal, setOpenTemplateModal] = useState(false);
  const [sendEmailOpen, setSendEmailOpen] = useState(false);
  const [linkedInModalOpen, setLinkedInModalOpen] = useState(false);

  const initialLoadedRef = useRef(false);
  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    GetResumeInfo();
  }, [resumeId]);

  const GetResumeInfo = useCallback(() => {
    if (!resumeId) return;

    GlobalApi.GetResumeById(resumeId)
      .then((resp) => {
        const serverData = resp.data?.data || {};
        const localDraft = loadCVFromLocalStorage(resumeId);

        if (localDraft && localDraft.cvData && localDraft.savedAt) {
          const localSavedDate = new Date(localDraft.savedAt);
          const serverUpdatedDate = serverData.updatedAt ? new Date(serverData.updatedAt) : new Date(0);

          if (localSavedDate > serverUpdatedDate) {
            const merged = normalizeResumeData({
              ...serverData,
              ...localDraft.cvData,
            });
            setResumeInfo(merged);
            setIsLoadedFromLocal(true);
            setLastLocalSaveTime(localDraft.savedAt);
            setLocalSaveStatus('restored');
            toast.success('Restored your latest auto-saved draft from local storage!', {
              description: `Last modified: ${formatSavedTime(localDraft.savedAt)}`,
            });
          } else {
            setResumeInfo(normalizeResumeData(serverData));
          }
        } else {
          setResumeInfo(normalizeResumeData(serverData));
        }

        setTimeout(() => {
          initialLoadedRef.current = true;
        }, 300);
      })
      .catch((err) => {
        console.error('Failed to fetch resume from API:', err);
        const localDraft = loadCVFromLocalStorage(resumeId);
        if (localDraft && localDraft.cvData) {
          setResumeInfo(normalizeResumeData(localDraft.cvData));
          setIsLoadedFromLocal(true);
          setLastLocalSaveTime(localDraft.savedAt);
          toast.info('Loaded CV data from local storage backup.');
        }
        setTimeout(() => {
          initialLoadedRef.current = true;
        }, 300);
      });
  }, [resumeId]);

  // Persistent Auto-Save effect: triggers whenever input fields or resumeInfo changes
  useEffect(() => {
    if (!initialLoadedRef.current || !resumeInfo) return;

    setLocalSaveStatus('saving');

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      const success = saveCVToLocalStorage(resumeId, resumeInfo);
      if (success) {
        const now = new Date().toISOString();
        setLastLocalSaveTime(now);
        setLocalSaveStatus('saved');
      }
    }, 300);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [resumeInfo, resumeId]);

  const clearLocalDraft = useCallback(() => {
    clearCVFromLocalStorage(resumeId);
    setIsLoadedFromLocal(false);
    initialLoadedRef.current = false;
    GetResumeInfo();
    toast.success('Local storage draft cleared. Reset to server version.');
  }, [resumeId, GetResumeInfo]);

  const completion = calculateResumeCompletion(resumeInfo);

  return (
    <ResumeInfoContext.Provider
      value={{
        resumeInfo,
        setResumeInfo,
        localSaveStatus,
        lastLocalSaveTime,
        isLoadedFromLocal,
        clearLocalDraft,
        isPreviewMode,
        setIsPreviewMode,
      }}
    >
      <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 transition-colors">
        {/* PREVIEW MODE TOP BANNER */}
        {isPreviewMode ? (
          <div className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white p-3 sm:px-6 shadow-md no-print">
            <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPreviewMode(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-white border-slate-700 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Edit3 className="h-4 w-4 text-purple-400" />
                  <span>Exit Preview & Edit</span>
                </Button>

                <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 border-l border-slate-700 pl-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-semibold text-slate-200">Print-Ready Preview Mode</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenTemplateModal(true)}
                  className="bg-slate-800 hover:bg-slate-700 text-white border-slate-700 text-xs gap-1.5 cursor-pointer"
                >
                  <LayoutTemplate className="h-3.5 w-3.5 text-blue-400" />
                  <span className="hidden sm:inline">Change Template</span>
                </Button>

                <Button
                  variant="default"
                  size="sm"
                  onClick={() => printResume(resumeInfo?.title || 'Resume')}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold gap-1.5 shadow-sm cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print / Save PDF</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSendEmailOpen(true)}
                  className="bg-indigo-900/80 hover:bg-indigo-800 text-white border-indigo-700 text-xs gap-1.5 cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Email PDF</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLinkedInModalOpen(true)}
                  className="bg-sky-900/80 hover:bg-sky-800 text-white border-sky-700 text-xs gap-1.5 cursor-pointer"
                >
                  <Linkedin className="h-3.5 w-3.5 text-sky-300 fill-current" />
                  <span>LinkedIn</span>
                </Button>

                <Link to={`/my-resume/${resumeId}/view`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 text-xs gap-1 cursor-pointer"
                  >
                    <span>Full View</span>
                    <ExternalLink className="h-3.5 w-3.5 ml-0.5" />
                  </Button>
                </Link>
              </div>

            </div>
          </div>
        ) : null}

        <div className={`p-4 sm:p-6 md:p-8 space-y-6 ${isPreviewMode ? 'pt-6' : ''}`}>
          {/* Editor Top Bar (Shown in Edit mode) */}
          {!isPreviewMode && (
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs"
                  style={{ backgroundColor: resumeInfo?.themeColor || '#9f5bff' }}
                >
                  {resumeInfo?.title ? resumeInfo.title.charAt(0).toUpperCase() : 'R'}
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    {resumeInfo?.title || 'Editing Resume'}
                  </h1>
                  <p className="text-xs text-slate-500">
                    {resumeInfo?.targetJobTitle || resumeInfo?.jobTitle || 'Target position not set'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                {/* Local Storage Auto-Save Indicator */}
                <div className="flex items-center gap-2 text-xs bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <HardDrive className="h-3.5 w-3.5 text-primary shrink-0" />
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Auto-Save:</span>
                    <span className="text-slate-500 font-mono text-[11px]">
                      {localSaveStatus === 'saving' && 'Saving to LocalStorage...'}
                      {localSaveStatus === 'saved' &&
                        (lastLocalSaveTime ? `Saved ${formatSavedTime(lastLocalSaveTime)}` : 'Active')}
                      {localSaveStatus === 'restored' && 'Draft Restored'}
                    </span>
                  </div>
                  {isLoadedFromLocal && (
                    <button
                      type="button"
                      onClick={clearLocalDraft}
                      title="Discard local storage draft and reset to server version"
                      className="ml-1 text-[11px] text-amber-600 hover:text-amber-700 flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                  )}
                </div>

                {/* Completion Progress Widget */}
                <div className="w-full sm:w-48 space-y-1.5 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-1">
                      {completion.status === 'COMPLETE' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                      )}
                      Progress
                    </span>
                    <span className="font-mono text-primary">{completion.percentage}%</span>
                  </div>

                  <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${completion.percentage}%`,
                        backgroundColor: resumeInfo?.themeColor || '#9f5bff',
                      }}
                    />
                  </div>
                </div>

                {/* Preview Mode Toggle Button */}
                <Button
                  type="button"
                  onClick={() => setIsPreviewMode(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs gap-1.5 shadow-sm cursor-pointer w-full sm:w-auto"
                >
                  <Eye className="h-4 w-4" />
                  <span>Preview Mode</span>
                </Button>
              </div>
            </div>
          )}

          {/* MAIN CONTENT AREA */}
          {isPreviewMode ? (
            /* PREVIEW MODE: Clean, full-width print presentation canvas */
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2 no-print">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  Showing full-screen print view. All editor controls are hidden.
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setIsPreviewMode(false)}
                  className="text-amber-800 dark:text-amber-200 underline hover:bg-amber-100 dark:hover:bg-amber-900/50"
                >
                  Exit Preview
                </Button>
              </div>

              <div id="print-area" className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-4 sm:p-8 md:p-12 transition-all">
                <ResumePreview />
              </div>
            </div>
          ) : (
            /* EDITOR MODE: 2-Column Split Editor */
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form Controls Column */}
              <div className="lg:col-span-6 space-y-4">
                <FormSection />
              </div>

              {/* Live Preview Column */}
              <div className="lg:col-span-6 sticky top-6">
                <div className="mb-2 flex justify-between items-center px-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-primary" /> Live Document Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPreviewMode(true)}
                    className="text-xs font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" /> Fullscreen
                  </button>
                </div>

                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200/50 dark:bg-slate-900/50 p-2 sm:p-4 max-h-[82vh] overflow-y-auto">
                  <ResumePreview />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Global Template Selector Modal */}
        <TemplateSelectorModal open={openTemplateModal} onOpenChange={setOpenTemplateModal} />

        {/* Direct Email Modal */}
        <SendResumeEmailModal
          open={sendEmailOpen}
          onOpenChange={setSendEmailOpen}
          resumeData={resumeInfo}
          elementId="print-area"
        />

        {/* LinkedIn Modal */}
        <ExportToLinkedInModal
          open={linkedInModalOpen}
          onOpenChange={setLinkedInModalOpen}
          resume={resumeInfo}
        />
      </div>
    </ResumeInfoContext.Provider>
  );
}


export default EditResume;

