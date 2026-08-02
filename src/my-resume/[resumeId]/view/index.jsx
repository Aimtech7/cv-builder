import Header from '@/components/custom/Header'
import { Button } from '@/components/ui/button'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import ResumePreview from '@/dashboard/resume/components/ResumePreview'
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import GlobalApi from './../../../../service/GlobalApi'
import { RWebShare } from 'react-web-share'
import { printResume } from '@/lib/printUtils'
import { Printer, Download, Mail, Share2, Linkedin } from 'lucide-react'
import SendResumeEmailModal from '@/components/modals/SendResumeEmailModal'
import ExportToLinkedInModal from '@/components/modals/ExportToLinkedInModal'

function ViewResume() {

    const [resumeInfo,setResumeInfo]=useState();
    const [sendEmailOpen, setSendEmailOpen] = useState(false);
    const [linkedInModalOpen, setLinkedInModalOpen] = useState(false);
    const {resumeId}=useParams();

    const GetResumeInfo = useCallback(() => {
        if (!resumeId) return;
        GlobalApi.GetResumeById(resumeId).then(resp=>{
            console.log(resp.data.data);
            setResumeInfo(resp.data.data);
        })
    }, [resumeId]);

    useEffect(()=>{
        GetResumeInfo();
    },[GetResumeInfo])

    const HandleDownload=()=>{
        const name = resumeInfo?.firstName && resumeInfo?.lastName 
            ? `${resumeInfo.firstName}_${resumeInfo.lastName}_Resume`
            : resumeInfo?.title || 'Resume';
        printResume(name);
    }

  return (
    <ResumeInfoContext.Provider value={{resumeInfo,setResumeInfo}} >
        <div id="no-print">
        <Header/>

        <div className='my-10 mx-10 md:mx-20 lg:mx-36'>
            <h2 className='text-center text-2xl font-semibold text-slate-900 dark:text-slate-100'>
                Congrats! Your Ultimate AI generated Resume is ready! </h2>
                <p className='text-center text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-xl mx-auto'>
                    Download your resume as PDF, email it directly to recruiters, or share your unique link.
                </p>
            <div className='flex flex-wrap justify-center items-center my-8 gap-3'>
                <Button onClick={HandleDownload} className="gap-2 bg-primary text-white hover:bg-primary/90 font-semibold shadow-sm">
                  <Printer className="w-4 h-4" /> Download / Print PDF
                </Button>

                <Button onClick={() => setSendEmailOpen(true)} variant="outline" className="gap-2 border-slate-300 dark:border-slate-700 font-semibold">
                  <Mail className="w-4 h-4 text-primary" /> Email Resume PDF
                </Button>

                <Button onClick={() => setLinkedInModalOpen(true)} className="gap-2 bg-[#0a66c2] hover:bg-[#004182] text-white font-semibold shadow-sm">
                  <Linkedin className="w-4 h-4 fill-current" /> Export to LinkedIn
                </Button>
               
                <RWebShare
                    data={{
                      text: "Hello Everyone, This is my resume please open url to see it",
                      url: window.location.origin + "/my-resume/" + resumeId + "/view",
                      title: (resumeInfo?.firstName || "") + " " + (resumeInfo?.lastName || "") + " resume",
                    }}
                    onClick={() => console.log("shared successfully!")}
                > 
                  <Button variant="secondary" className="gap-2 font-semibold">
                    <Share2 className="w-4 h-4" /> Share Link
                  </Button>
                </RWebShare>
            </div>
        </div>
            
        </div>
        <div className='my-10 mx-10 md:mx-20 lg:mx-36'>
        <div id="print-area" className="resume-container">
                <ResumePreview/>
            </div>
        </div>

        <SendResumeEmailModal
          open={sendEmailOpen}
          onOpenChange={setSendEmailOpen}
          resumeData={resumeInfo}
          elementId="print-area"
        />

        <ExportToLinkedInModal
          open={linkedInModalOpen}
          onOpenChange={setLinkedInModalOpen}
          resume={resumeInfo}
        />
    </ResumeInfoContext.Provider>
  )
}

export default ViewResume
