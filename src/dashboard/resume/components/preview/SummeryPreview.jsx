import React from 'react';
import DOMPurify from 'dompurify';

function SummeryPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const summaryText = resumeInfo?.summery || '';

  if (!summaryText || !summaryText.trim()) return null;

  const sanitized = DOMPurify.sanitize(summaryText);

  return (
    <div className="my-5 resume-section-break">
      <h2
        className="text-center font-bold text-sm tracking-wide uppercase mb-1"
        style={{ color: themeColor }}
      >
        Professional Summary
      </h2>
      <hr className="border-[1px] mb-3" style={{ borderColor: themeColor }} />

      <div
        className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1"
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    </div>
  );
}

export default SummeryPreview;
