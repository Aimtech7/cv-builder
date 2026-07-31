import React from 'react';

function ReferencesPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.references || [];

  if (!list || list.length === 0) return null;

  const textOnlyRef = list.find((r) => r.textOnly);

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        References
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      {textOnlyRef ? (
        <p className="text-xs text-center italic text-slate-600 dark:text-slate-400">
          References available upon request.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {list.map((item, index) => (
            <div key={item.id || index} className="space-y-0.5">
              <h4 className="font-bold text-slate-800 dark:text-slate-200">{item?.name}</h4>
              <p className="text-slate-600 dark:text-slate-400">
                {item?.jobTitle} {item?.company ? `at ${item.company}` : ''}
              </p>
              {item?.relationship && (
                <p className="text-[11px] text-slate-500 italic">Relationship: {item.relationship}</p>
              )}
              {item?.email && <p className="text-[11px] text-slate-500">{item.email}</p>}
              {item?.phone && <p className="text-[11px] text-slate-500">{item.phone}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReferencesPreview;
