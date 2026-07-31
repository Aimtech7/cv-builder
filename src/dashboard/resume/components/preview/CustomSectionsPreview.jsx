import React from 'react';
import DOMPurify from 'dompurify';

function CustomSectionsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const customSections = resumeInfo?.customSections || [];

  if (!customSections || customSections.length === 0) return null;

  return (
    <>
      {customSections.map((sec, secIdx) => {
        if (!sec.entries || sec.entries.length === 0) return null;

        return (
          <div key={sec.id || secIdx} className="my-5 resume-section-break">
            <h2
              className="text-center font-bold text-sm tracking-wide uppercase mb-1"
              style={{ color: themeColor }}
            >
              {sec.sectionTitle || 'Custom Section'}
            </h2>
            <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

            <div className="space-y-3">
              {sec.entries.map((entry, entryIdx) => {
                const sanitizedDesc = entry?.description ? DOMPurify.sanitize(entry.description) : '';

                return (
                  <div key={entry.id || entryIdx} className="space-y-1">
                    <div className="flex justify-between items-baseline flex-wrap text-sm">
                      <h3 className="font-bold text-slate-900 dark:text-slate-100">
                        {entry?.title}{' '}
                        {entry?.subtitle && (
                          <span className="font-normal text-slate-600">({entry.subtitle})</span>
                        )}
                      </h3>
                      {entry?.date && <span className="text-xs font-medium text-slate-500">{entry.date}</span>}
                    </div>

                    {sanitizedDesc && (
                      <div
                        className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: sanitizedDesc }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}

export default CustomSectionsPreview;
