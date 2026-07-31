import React from 'react';

function SkillsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.skills || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Skills
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {list.map((skill, index) => {
          const skillName = typeof skill === 'string' ? skill : skill.name;
          const rating = skill.rating || 0;
          const level = skill.level;

          return (
            <div key={skill.id || index} className="flex flex-col justify-center space-y-1 bg-slate-50/60 dark:bg-slate-800/30 p-2 rounded border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                <span>{skillName}</span>
                {level && <span className="text-[10px] text-slate-500 font-normal">{level}</span>}
              </div>

              {rating > 0 && (
                <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      backgroundColor: themeColor,
                      width: `${Math.min(100, Math.max(0, rating * 20))}%`,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SkillsPreview;
