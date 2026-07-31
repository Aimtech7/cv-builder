import React from 'react';
import DOMPurify from 'dompurify';

function AwardsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.awards || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Awards & Achievements
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-2.5 text-xs">
        {list.map((item, index) => {
          const sanitizedDesc = item?.description ? DOMPurify.sanitize(item.description) : '';

          return (
            <div key={item.id || index} className="space-y-0.5">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {item?.title} {item?.issuer && <span className="font-normal text-slate-600">— {item.issuer}</span>}
                </span>
                {item?.date && <span className="text-slate-500">{item.date}</span>}
              </div>
              {sanitizedDesc && (
                <div
                  className="text-slate-600 dark:text-slate-400 leading-relaxed"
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

export default AwardsPreview;
