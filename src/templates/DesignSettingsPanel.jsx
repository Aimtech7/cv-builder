import React, { useContext } from 'react';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { Button } from '@/components/ui/button';
import { getTemplateById } from './registry';
import GlobalApi from '../../service/GlobalApi';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Palette, Type, FileBox, LayoutList, RotateCcw } from 'lucide-react';

const COLOR_SWATCHES = [
  '#4f46e5', // Indigo
  '#2563eb', // Blue
  '#0284c7', // Sky
  '#0d9488', // Teal
  '#10b981', // Emerald
  '#15803d', // Green
  '#b45309', // Amber
  '#ea580c', // Orange
  '#dc2626', // Red
  '#e11d48', // Rose
  '#c026d3', // Fuchsia
  '#7c3aed', // Purple
  '#0f172a', // Dark Slate
  '#1e3a8a', // Navy
  '#334155', // Slate
  '#000000', // Black
];

const FONT_OPTIONS = [
  { id: 'sans', label: 'Standard Sans', preview: 'Inter / System' },
  { id: 'serif', label: 'Classic Serif', preview: 'Merriweather' },
  { id: 'modern', label: 'Modern Clean', preview: 'Plus Jakarta' },
  { id: 'mono', label: 'Tech Monospace', preview: 'Fira Code' },
];

export default function DesignSettingsPanel({ onSaveSuccess }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();

  const currentTemplate = getTemplateById(resumeInfo?.templateId);
  const designSettings = resumeInfo?.designSettings || currentTemplate.defaultDesignSettings;
  const currentThemeColor = resumeInfo?.themeColor || designSettings?.themeColor || '#4f46e5';

  const updateSetting = (key, value) => {
    const updatedSettings = {
      ...designSettings,
      [key]: value,
    };

    const newResume = {
      ...resumeInfo,
      designSettings: updatedSettings,
      ...(key === 'themeColor' ? { themeColor: value } : {}),
    };

    setResumeInfo(newResume);

    // Save to API
    if (resumeId) {
      GlobalApi.UpdateResumeDetail(resumeId, {
        data: {
          designSettings: updatedSettings,
          ...(key === 'themeColor' ? { themeColor: value } : {}),
        },
      }).catch((err) => {
        console.error('Failed to update design settings:', err);
      });
    }
  };

  const handleResetDefaults = () => {
    const defaultSettings = currentTemplate.defaultDesignSettings;
    const newResume = {
      ...resumeInfo,
      designSettings: defaultSettings,
      themeColor: defaultSettings.themeColor,
    };
    setResumeInfo(newResume);

    if (resumeId) {
      GlobalApi.UpdateResumeDetail(resumeId, {
        data: {
          designSettings: defaultSettings,
          themeColor: defaultSettings.themeColor,
        },
      })
        .then(() => {
          toast.success('Design settings reset to template defaults.');
        })
        .catch(() => {
          toast.error('Failed to reset design settings.');
        });
    }
  };

  return (
    <div className="space-y-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Palette className="h-4 w-4 text-primary" /> Customize Document Design
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleResetDefaults}
          className="text-xs h-8 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 gap-1"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
        </Button>
      </div>

      {/* 1. Accent Color */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Palette className="h-3.5 w-3.5 text-slate-400" /> Accent Color
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {COLOR_SWATCHES.map((color) => {
            const isSelected = currentThemeColor.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                onClick={() => updateSetting('themeColor', color)}
                className={`w-7 h-7 rounded-full transition-transform cursor-pointer border-2 ${
                  isSelected ? 'scale-110 border-slate-900 dark:border-white shadow-md' : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            );
          })}
          {/* Custom Color Picker */}
          <div className="relative w-7 h-7 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 cursor-pointer">
            <input
              type="color"
              value={currentThemeColor}
              onChange={(e) => updateSetting('themeColor', e.target.value)}
              className="absolute -top-2 -left-2 w-12 h-12 cursor-pointer opacity-0"
              title="Choose Custom Color"
            />
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-indigo-500 via-pink-500 to-yellow-400 text-[10px] text-white font-bold">
              +
            </div>
          </div>
        </div>
      </div>

      {/* 2. Font Family */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Type className="h-3.5 w-3.5 text-slate-400" /> Typography Family
        </label>
        <div className="grid grid-cols-2 gap-2">
          {FONT_OPTIONS.map((font) => {
            const isSelected = (designSettings?.fontFamily || 'sans') === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => updateSetting('fontFamily', font.id)}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'border-primary bg-primary/5 text-primary font-bold shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="font-semibold text-slate-900 dark:text-slate-100">{font.label}</div>
                <div className="text-[10px] opacity-70 mt-0.5">{font.preview}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Page Size & Density */}
      <div className="grid grid-cols-2 gap-4">
        {/* Page Size */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <FileBox className="h-3.5 w-3.5 text-slate-400" /> Page Format
          </label>
          <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {['A4', 'LETTER'].map((size) => {
              const active = (designSettings?.pageSize || 'A4') === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => updateSetting('pageSize', size)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spacing / Density */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <LayoutList className="h-3.5 w-3.5 text-slate-400" /> Density
          </label>
          <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {[
              { id: 'compact', label: 'Compact' },
              { id: 'normal', label: 'Normal' },
              { id: 'spacious', label: 'Wide' },
            ].map((density) => {
              const active = (designSettings?.sectionSpacing || 'normal') === density.id;
              return (
                <button
                  key={density.id}
                  type="button"
                  onClick={() => updateSetting('sectionSpacing', density.id)}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {density.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
