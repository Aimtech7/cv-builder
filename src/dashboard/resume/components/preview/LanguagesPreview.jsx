import React from 'react';

function LanguagesPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.languages || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Languages
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
        {list.map((item, index) => (
          <div key={item.id || index} className="flex items-center gap-1.5">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {item?.name || item?.language}:
            </span>
            <span className="text-slate-600 dark:text-slate-400">{item?.proficiency}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LanguagesPreview;
