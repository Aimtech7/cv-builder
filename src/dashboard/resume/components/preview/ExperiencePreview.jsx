import React from 'react';
import DOMPurify from 'dompurify';
import { formatResumeDate } from '@/lib/resumeModel';

function ExperiencePreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.experience || resumeInfo?.Experience || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Professional Experience
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-4">
        {list.map((item, index) => {
          const location = [item?.city, item?.state || item?.country].filter(Boolean).join(', ');
          const dateRange = formatResumeDate(item?.startDate, item?.endDate, item?.currentlyWorking);
          const sanitizedHTML = DOMPurify.sanitize(item?.workSummery || item?.description || '');

          return (
            <div key={item.id || index} className="space-y-1">
              <div className="flex justify-between items-baseline flex-wrap text-sm">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {item?.title}{' '}
                  {item?.companyName && (
                    <span className="font-normal text-slate-700 dark:text-slate-300">
                      | {item.companyName}
                    </span>
                  )}
                </h3>
                {dateRange && (
                  <span className="text-xs font-medium text-slate-500">{dateRange}</span>
                )}
              </div>

              {location && <p className="text-xs text-slate-500 italic">{location}</p>}

              {sanitizedHTML && (
                <div
                  className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed rsw-ce space-y-1"
                  dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExperiencePreview;
