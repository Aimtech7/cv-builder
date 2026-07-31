import React from 'react';
import { normalizeResumeData } from '../lib/resumeModel';
import { getTemplateById } from './registry';

export default function TemplateRenderer({
  templateId,
  resume,
  designSettings,
  className = '',
  scale = 1,
}) {
  const norm = normalizeResumeData(resume || {});

  // Determine final template ID
  const effectiveTemplateId = templateId || norm.templateId || 'modern-edge';
  const templateMeta = getTemplateById(effectiveTemplateId);

  // Merge design settings
  const mergedDesignSettings = {
    ...templateMeta.defaultDesignSettings,
    ...(norm.designSettings || {}),
    ...(designSettings || {}),
  };

  // If themeColor is explicitly set on norm, prioritize it
  if (norm.themeColor && !designSettings?.themeColor) {
    mergedDesignSettings.themeColor = norm.themeColor;
  }

  const TemplateComponent = templateMeta.component;

  const pageSizeStyle =
    mergedDesignSettings.pageSize === 'LETTER'
      ? { minHeight: '1056px', width: '100%', maxWidth: '816px' }
      : { minHeight: '842px', width: '100%', maxWidth: '794px' };

  return (
    <div
      id="print-area"
      className={`template-renderer-container resume-container print-area mx-auto shadow-md rounded-lg overflow-hidden transition-all duration-300 ${className}`}
      style={{
        ...pageSizeStyle,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'top center',
      }}
    >
      <TemplateComponent resume={norm} designSettings={mergedDesignSettings} />
    </div>
  );
}
