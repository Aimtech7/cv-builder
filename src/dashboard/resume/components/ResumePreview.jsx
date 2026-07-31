import React, { useContext } from 'react';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import TemplateRenderer from '@/templates/TemplateRenderer';

function ResumePreview() {
  const { resumeInfo } = useContext(ResumeInfoContext);

  return (
    <div className="w-full flex justify-center">
      <TemplateRenderer resume={resumeInfo} />
    </div>
  );
}

export default ResumePreview;
