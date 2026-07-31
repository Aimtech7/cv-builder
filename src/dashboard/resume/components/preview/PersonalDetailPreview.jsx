import React from 'react';

function PersonalDetailPreview({ resumeInfo }) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';

  const contactItems = [
    resumeInfo?.phone,
    resumeInfo?.email,
    resumeInfo?.city && resumeInfo?.country
      ? `${resumeInfo.city}, ${resumeInfo.country}`
      : resumeInfo?.address,
    resumeInfo?.linkedin && `LinkedIn: ${resumeInfo.linkedin.replace(/^https?:\/\/(www\.)?/, '')}`,
    resumeInfo?.github && `GitHub: ${resumeInfo.github.replace(/^https?:\/\/(www\.)?/, '')}`,
    resumeInfo?.portfolio && `Portfolio: ${resumeInfo.portfolio.replace(/^https?:\/\/(www\.)?/, '')}`,
    resumeInfo?.otherLink && resumeInfo.otherLink.replace(/^https?:\/\/(www\.)?/, ''),
  ].filter(Boolean);

  return (
    <div className="text-center space-y-1">
      {resumeInfo?.profilePhoto && (
        <div className="flex justify-center mb-2">
          <img
            src={resumeInfo.profilePhoto}
            alt="Profile"
            className="w-16 h-16 rounded-full object-cover border-2 shadow-xs"
            style={{ borderColor: themeColor }}
          />
        </div>
      )}

      {(resumeInfo?.firstName || resumeInfo?.lastName) && (
        <h1 className="font-extrabold text-2xl tracking-tight" style={{ color: themeColor }}>
          {resumeInfo?.firstName} {resumeInfo?.lastName}
        </h1>
      )}

      {resumeInfo?.jobTitle && (
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          {resumeInfo?.jobTitle}
        </h2>
      )}

      {contactItems.length > 0 && (
        <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400 pt-1">
          {contactItems.map((item, idx) => (
            <React.Fragment key={idx}>
              <span>{item}</span>
              {idx < contactItems.length - 1 && (
                <span className="text-slate-300 dark:text-slate-700">•</span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      <hr
        className="border-[1.5px] my-3"
        style={{ borderColor: themeColor }}
      />
    </div>
  );
}

export default PersonalDetailPreview;
