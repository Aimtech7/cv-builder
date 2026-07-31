import React from 'react';
import { formatResumeDate } from '@/lib/resumeModel';

function CertificationsPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const list = resumeInfo?.certifications || [];

  if (!list || list.length === 0) return null;

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Certifications
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div className="space-y-2">
        {list.map((item, index) => {
          const dateStr = formatResumeDate(item?.issueDate, item?.expiryDate, item?.doesNotExpire, 'No Expiry');

          return (
            <div key={item.id || index} className="flex justify-between items-baseline text-xs">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{item?.name}</span>
                {item?.issuer && <span className="text-slate-600"> — {item.issuer}</span>}
                {item?.credentialId && (
                  <span className="text-slate-400 text-[11px] block">
                    Credential ID: {item.credentialId}
                  </span>
                )}
              </div>
              {dateStr && <span className="text-slate-500 shrink-0 ml-2">{dateStr}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CertificationsPreview;
