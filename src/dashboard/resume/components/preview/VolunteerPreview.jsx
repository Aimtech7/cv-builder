import React from 'react';
import DOMPurify from 'dompurify';
import { formatResumeDate } from '@/lib/resumeModel';

function VolunteerPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.volunteer || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Volunteer Experience
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-3">
        {list.map((item, index) => {
          const dateRange = formatResumeDate(item?.startDate, item?.endDate, item?.currentlyVolunteering);
          const sanitizedDesc = item?.description ? DOMPurify.sanitize(item.description) : '';

          return (
            <div key={item.id || index} className="space-y-1">
              <div className="flex justify-between items-baseline flex-wrap text-sm">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {item?.role}{' '}
                  {item?.organization && (
                    <span className="font-normal text-slate-700 dark:text-slate-300">
                      | {item.organization}
                    </span>
                  )}
                </h3>
                {dateRange && <span className="text-xs font-medium text-slate-500">{dateRange}</span>}
              </div>

              {item?.location && <p className="text-xs text-slate-500 italic">{item.location}</p>}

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
}

export default VolunteerPreview;
