import { Button } from '@/components/ui/button';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { Brain, LoaderCircle } from 'lucide-react';
import React, { useContext, useState } from 'react';
import { BtnBold, BtnBulletList, BtnItalic, BtnLink, BtnNumberedList, BtnStrikeThrough, BtnUnderline, Editor, EditorProvider, Separator, Toolbar } from 'react-simple-wysiwyg';
import { AiApi } from '@/service/AiApi.js';
import { toast } from 'sonner';
import AiRewriteModal from './AiRewriteModal';

function RichTextEditor({ onRichTextEditorChange, index, defaultValue }) {
  const [value, setValue] = useState(defaultValue || '');
  const { resumeInfo } = useContext(ResumeInfoContext);
  const [loading, setLoading] = useState(false);

  const list = resumeInfo?.experience || resumeInfo?.Experience || [];
  const currentItem = list[index] || {};
  const currentTitle = currentItem.title || currentItem.positionTitle || resumeInfo?.jobTitle || '';
  const currentCompany = currentItem.companyName || currentItem.company || '';

  const GenerateSummeryFromAI = async () => {
    if (!currentTitle) {
      toast.error('Please add a Position Title first');
      return;
    }

    setLoading(true);
    try {
      const result = await AiApi.improveExperience(currentTitle, currentCompany || 'Company', value || '');
      const htmlText = result?.enhancedHtml || result || '';
      setValue(htmlText);

      // Trigger change callback for parent form
      onRichTextEditorChange({ target: { value: htmlText } });
      toast.success('AI bullet points generated with active action verbs!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate experience bullet points.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyRewrite = (newHtml) => {
    setValue(newHtml);
    onRichTextEditorChange({ target: { value: newHtml } });
  };

  return (
    <div>
      <div className="flex justify-between my-2 items-center gap-2 flex-wrap">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Summary / Bullets</label>
        
        <div className="flex items-center gap-2">
          <AiRewriteModal
            currentText={value}
            onApply={handleApplyRewrite}
            jobTitle={currentTitle}
            company={currentCompany}
            buttonText="AI Rewrite"
            buttonSize="sm"
            isHtml={true}
          />

          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={GenerateSummeryFromAI}
            disabled={loading}
            className="flex gap-1.5 border-primary text-primary"
          >
            {loading ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>
                <Brain className="h-3.5 w-3.5" /> AI Enhance
              </>
            )}
          </Button>
        </div>
      </div>
      <EditorProvider>
        <Editor
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onRichTextEditorChange(e);
          }}
        >
          <Toolbar>
            <BtnBold />
            <BtnItalic />
            <BtnUnderline />
            <BtnStrikeThrough />
            <Separator />
            <BtnNumberedList />
            <BtnBulletList />
            <Separator />
            <BtnLink />
          </Toolbar>
        </Editor>
      </EditorProvider>
    </div>
  );
}

export default RichTextEditor;