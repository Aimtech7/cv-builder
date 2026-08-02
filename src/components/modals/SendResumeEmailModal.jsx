import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Mail, Send, Loader2, FileText, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function SendResumeEmailModal({ open, onOpenChange, resumeData, elementId = 'print-area' }) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachPdf, setAttachPdf] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open && resumeData) {
      const candidateName = `${resumeData.firstName || ''} ${resumeData.lastName || ''}`.trim() || resumeData.title || 'Candidate';
      const jobTitle = resumeData.jobTitle || resumeData.title || 'Professional Role';
      
      setSubject(`Resume Application: ${candidateName} - ${jobTitle}`);
      setMessage(
        `Dear Hiring Manager,\n\nPlease find attached my updated professional resume for your review.\n\nBest regards,\n${candidateName}\n${resumeData.email || ''}`
      );
    }
  }, [open, resumeData]);

  const handleSendEmail = async (e) => {
    e.preventDefault();

    if (!recipientEmail || !recipientEmail.trim()) {
      toast.error('Please enter a valid recipient email address');
      return;
    }

    setSending(true);

    try {
      let pdfBase64 = null;
      const candidateName = `${resumeData?.firstName || ''}_${resumeData?.lastName || ''}`.trim() || 'Resume';
      const filename = `${candidateName.replace(/\s+/g, '_')}_Resume.pdf`;

      // Render PDF from print area if requested
      if (attachPdf) {
        const printElement = document.getElementById(elementId) || document.querySelector('.resume-container');
        if (printElement) {
          toast.info('Generating PDF document attachment...', { duration: 2000 });
          
          const canvas = await html2canvas(printElement, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
          });

          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
          });

          const imgWidth = 210; // A4 width in mm
          const pageHeight = 297; // A4 height in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          let heightLeft = imgHeight;
          let position = 0;

          pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;

          while (heightLeft > 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
          }

          pdfBase64 = pdf.output('datauristring');
        }
      }

      // Dispatch request to backend API
      const response = await fetch('/api/resume/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientEmail: recipientEmail.trim(),
          recipientName: recipientName.trim(),
          subject: subject.trim(),
          message: message.trim(),
          pdfBase64,
          filename,
          resumeData,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to dispatch resume email');
      }

      toast.success(`Resume dispatched successfully to ${recipientEmail}`);
      if (data.previewUrl) {
        console.log('Email test preview URL:', data.previewUrl);
      }

      onOpenChange(false);
      setRecipientEmail('');
      setRecipientName('');
    } catch (err) {
      console.error('Error sending resume email:', err);
      toast.error(err.message || 'Failed to send resume email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-2.5 text-primary">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Email Resume PDF
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                Send your final formatted resume directly to a recruiter, hiring manager, or yourself.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSendEmail} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Recipient Email Address <span className="text-red-500">*</span>
            </label>
            <Input
              type="email"
              placeholder="e.g. hr@company.com or recruiter@tech.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              required
              className="text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Recipient Name / Title (Optional)
            </label>
            <Input
              type="text"
              placeholder="e.g. Jane Doe (Hiring Manager)"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Subject
            </label>
            <Input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              className="text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Cover Note / Message
            </label>
            <Textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include a short cover note for the recruiter..."
              className="text-xs resize-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="attachPdf"
              checked={attachPdf}
              onChange={(e) => setAttachPdf(e.target.checked)}
              className="rounded text-primary focus:ring-primary h-4 w-4 border-slate-300 dark:border-slate-700 cursor-pointer"
            />
            <label htmlFor="attachPdf" className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-primary" /> Attach formatted PDF resume document
            </label>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Dispatched securely via AimnexTech backend email transport.</span>
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={sending}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={sending}
              className="bg-primary hover:bg-primary/90 text-white text-xs font-semibold gap-1.5"
            >
              {sending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Dispatching...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" /> Send Resume Email
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default SendResumeEmailModal;
