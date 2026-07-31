import React, { useContext, useState, useRef, useCallback } from 'react';
import PersonalDetail from './forms/PersonalDetail';
import Summery from './forms/Summery';
import Experience from './forms/Experience';
import Education from './forms/Education';
import Skills from './forms/Skills';
import Projects from './forms/Projects';
import Certifications from './forms/Certifications';
import Languages from './forms/Languages';
import Awards from './forms/Awards';
import Volunteer from './forms/Volunteer';
import Publications from './forms/Publications';
import References from './forms/References';
import Interests from './forms/Interests';
import CustomSections from './forms/CustomSections';
import SectionManager from './forms/SectionManager';
import TemplateSelectorModal from '@/templates/TemplateSelectorModal';
import DesignSettingsPanel from '@/templates/DesignSettingsPanel';

import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  ArrowRight,
  Home,
  SlidersHorizontal,
  Eye,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  LayoutTemplate,
  Palette,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ThemeColor from './ThemeColor';
import GlobalApi from '../../../../service/GlobalApi';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { ALL_SECTION_NAMES } from '@/lib/resumeModel';
import { saveCVToLocalStorage, formatSavedTime } from '@/lib/autoSaveStorage';
import { HardDrive } from 'lucide-react';

const SECTION_KEYS = [
  'personalDetail',
  'summery',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
  'awards',
  'volunteer',
  'publications',
  'references',
  'interests',
  'customSections',
  'sectionManager',
  'designPanel',
];

function FormSection() {
  const [activeSectionKey, setActiveSectionKey] = useState('personalDetail');
  const [enableNext, setEnableNext] = useState(true);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'unsaved' | 'error'
  const [openTemplateModal, setOpenTemplateModal] = useState(false);
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const { resumeInfo, setResumeInfo, localSaveStatus, lastLocalSaveTime, setIsPreviewMode } = useContext(ResumeInfoContext);

  const debounceTimerRef = useRef(null);

  // Debounced Autosave Handler
  const handleAutosave = useCallback(
    (fieldData) => {
      setSaveStatus('unsaved');

      // Immediately persist to local storage as user types
      if (resumeInfo && resumeId) {
        saveCVToLocalStorage(resumeId, {
          ...resumeInfo,
          ...fieldData,
        });
      }

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        setSaveStatus('saving');
        GlobalApi.UpdateResumeDetail(resumeId, { data: fieldData })
          .then(() => {
            setSaveStatus('saved');
          })
          .catch((err) => {
            console.error('Autosave error:', err);
            setSaveStatus('error');
          });
      }, 1000);
    },
    [resumeId, resumeInfo]
  );

  const currentIndex = SECTION_KEYS.indexOf(activeSectionKey);

  const handleNext = () => {
    if (currentIndex < SECTION_KEYS.length - 1) {
      setActiveSectionKey(SECTION_KEYS[currentIndex + 1]);
    } else {
      navigate(`/my-resume/${resumeId}/view`);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setActiveSectionKey(SECTION_KEYS[currentIndex - 1]);
    }
  };

  const renderCurrentForm = () => {
    switch (activeSectionKey) {
      case 'personalDetail':
        return <PersonalDetail enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'summery':
        return <Summery enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'experience':
        return <Experience enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'education':
        return <Education enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'skills':
        return <Skills enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'projects':
        return <Projects enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'certifications':
        return <Certifications enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'languages':
        return <Languages enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'awards':
        return <Awards enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'volunteer':
        return <Volunteer enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'publications':
        return <Publications enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'references':
        return <References enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'interests':
        return <Interests enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'customSections':
        return <CustomSections enabledNext={setEnableNext} onAutosave={handleAutosave} />;
      case 'sectionManager':
        return (
          <SectionManager
            onAutosave={handleAutosave}
            onSelectSection={(key) => setActiveSectionKey(key)}
          />
        );
      case 'designPanel':
        return <DesignSettingsPanel />;
      default:
        return <PersonalDetail enabledNext={setEnableNext} onAutosave={handleAutosave} />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Controls & Navigation Bar */}
      <div className="flex flex-wrap justify-between items-center gap-2.5 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/dashboard">
            <Button variant="outline" size="icon" className="h-9 w-9">
              <Home className="h-4 w-4" />
            </Button>
          </Link>

          {/* Change Template Action */}
          <Button
            variant="default"
            size="sm"
            onClick={() => setOpenTemplateModal(true)}
            className="text-xs gap-1.5 shadow-xs"
          >
            <LayoutTemplate className="h-3.5 w-3.5" /> Change Template
          </Button>

          {/* Custom Design Action */}
          <Button
            variant={activeSectionKey === 'designPanel' ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setActiveSectionKey(activeSectionKey === 'designPanel' ? 'personalDetail' : 'designPanel')}
            className="text-xs gap-1.5"
          >
            <Palette className="h-3.5 w-3.5 text-primary" /> Design / Styling
          </Button>

          {setIsPreviewMode && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPreviewMode(true)}
              className="text-xs gap-1.5 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/50"
            >
              <Eye className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" /> Preview Mode
            </Button>
          )}

          <Button
            variant={activeSectionKey === 'sectionManager' ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setActiveSectionKey('sectionManager')}
            className="text-xs gap-1.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Reorder / Hide
          </Button>

          {/* Autosave Status Pill */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300">
            {localSaveStatus === 'saving' || saveStatus === 'saving' ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                <span>Saving to Local Storage...</span>
              </>
            ) : (
              <>
                <HardDrive className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="font-medium">Auto-saved to Local Storage</span>
                {lastLocalSaveTime && (
                  <span className="text-[10px] opacity-75 font-mono">
                    ({formatSavedTime(lastLocalSaveTime)})
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={currentIndex <= 0}
            onClick={handlePrev}
            className="h-9"
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Prev
          </Button>

          <Button size="sm" onClick={handleNext} className="h-9 gap-1">
            {currentIndex === SECTION_KEYS.length - 2 ? 'Finish & Preview' : 'Next'}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <Link to={`/my-resume/${resumeId}/view`}>
            <Button variant="secondary" size="sm" className="h-9 gap-1 text-xs">
              <Eye className="h-3.5 w-3.5" /> View / Download
            </Button>
          </Link>
        </div>
      </div>

      {/* Section Quick Selector Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
        {SECTION_KEYS.map((key) => {
          const isActive = activeSectionKey === key;
          let label = ALL_SECTION_NAMES[key] || key;
          if (key === 'designPanel') label = '🎨 Customize Design';

          return (
            <button
              key={key}
              onClick={() => setActiveSectionKey(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Active Form */}
      <div>{renderCurrentForm()}</div>

      {/* Template Selector Modal */}
      <TemplateSelectorModal open={openTemplateModal} onOpenChange={setOpenTemplateModal} />
    </div>
  );
}

export default FormSection;
