import React from 'react';
import DOMPurify from 'dompurify';
import { formatResumeDate } from '@/lib/resumeModel';

function ProjectsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.projects || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Projects
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-3">
        {list.map((item, index) => {
          const dateRange = formatResumeDate(item?.startDate, item?.endDate);
          const sanitizedDesc = item?.description ? DOMPurify.sanitize(item.description) : '';

          return (
            <div key={item.id || index} className="space-y-1">
              <div className="flex justify-between items-baseline flex-wrap text-sm">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {item?.title}{' '}
                  {item?.role && <span className="font-normal text-slate-600">({item.role})</span>}
                </h3>
                {dateRange && <span className="text-xs font-medium text-slate-500">{dateRange}</span>}
              </div>

              {(item?.projectUrl || item?.repoUrl) && (
                <div className="flex gap-3 text-xs text-slate-500">
                  {item?.projectUrl && (
                    <a
                      href={item.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline hover:text-primary"
                    >
                      Live Demo
                    </a>
                  )}
                  {item?.repoUrl && (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline hover:text-primary"
                    >
                      Repository
                    </a>
                  )}
                </div>
              )}

              {item?.techStack && (
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Technologies: {item.techStack}
                </p>
              )}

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

export default ProjectsPreview;
