import React from 'react';
import DOMPurify from 'dompurify';
import { formatResumeDate } from '@/lib/resumeModel';

function EducationalPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.education || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Education
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-3">
        {list.map((item, index) => {
          const degreeText = [item?.degree, item?.major].filter(Boolean).join(' in ');
          const dateRange = formatResumeDate(item?.startDate, item?.endDate, item?.currentlyStudying);
          const location = [item?.city, item?.country].filter(Boolean).join(', ');
          const sanitizedDesc = item?.description ? DOMPurify.sanitize(item.description) : '';

          return (
            <div key={item.id || index} className="space-y-1">
              <div className="flex justify-between items-baseline flex-wrap text-sm">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {item?.universityName}
                </h3>
                {dateRange && (
                  <span className="text-xs font-medium text-slate-500">{dateRange}</span>
                )}
              </div>

              <div className="flex justify-between items-center text-xs text-slate-700 dark:text-slate-300">
                <span>
                  {degreeText} {item?.grade && <strong className="ml-2">• GPA: {item.grade}</strong>}
                </span>
                {location && <span className="text-slate-500 italic">{location}</span>}
              </div>

              {sanitizedDesc && (
                <div
                  className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizedDesc }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EducationalPreview;
