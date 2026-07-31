import React from 'react';
import DOMPurify from 'dompurify';

function PublicationsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.publications || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Publications
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-2.5 text-xs">
        {list.map((item, index) => {
          const sanitizedDesc = item?.description ? DOMPurify.sanitize(item.description) : '';

          return (
            <div key={item.id || index} className="space-y-0.5">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {item?.title}{' '}
                  {item?.publisher && <span className="font-normal text-slate-600">— {item.publisher}</span>}
                </span>
                {item?.publicationDate && <span className="text-slate-500">{item.publicationDate}</span>}
              </div>
              {item?.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs underline hover:text-primary block text-slate-500"
                >
                  View Publication
                </a>
              )}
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

export default PublicationsPreview;
