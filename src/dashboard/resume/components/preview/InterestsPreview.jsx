import React from 'react';

function InterestsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.interests || [];

  if (!list || list.length === 0) return null;

  const names = list.map((i) => (typeof i === 'string' ? i : i.name)).filter(Boolean);

  if (names.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Interests & Hobbies
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="flex flex-wrap gap-2 text-xs">
        {names.map((name, index) => (
          <span
            key={index}
            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export default InterestsPreview;
