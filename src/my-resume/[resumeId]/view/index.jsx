import Header from '@/components/custom/Header'
import { Button } from '@/components/ui/button'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import ResumePreview from '@/dashboard/resume/components/ResumePreview'
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import GlobalApi from './../../../../service/GlobalApi'
import { RWebShare } from 'react-web-share'
import { printResume } from '@/lib/printUtils'
import { Printer, Download } from 'lucide-react'

function ViewResume() {

    const [resumeInfo,setResumeInfo]=useState();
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
            <h2 className='text-center text-2xl font-medium'>
                Congrats! Your Ultimate AI generated Resume is ready! </h2>
                <p className='text-center text-gray-400'>Now you are ready to download your resume as PDF and share your unique 
                    resume URL with employers, friends, and network </p>
            <div className='flex justify-between px-10 md:px-44 my-10 gap-4'>
                <Button onClick={HandleDownload} className="gap-2">
                  <Printer className="w-4 h-4" /> Download / Print PDF
                </Button>
               
                <RWebShare
        data={{
          text: "Hello Everyone, This is my resume please open url to see it",
          url: import.meta.env.VITE_BASE_URL+"/my-resume/"+resumeId+"/view",
          title: resumeInfo?.firstName+" "+resumeInfo?.lastName+" resume",
        }}
        onClick={() => console.log("shared successfully!")}
      > <Button variant="outline">Share</Button>
      </RWebShare>
            </div>
        </div>
            
        </div>
        <div className='my-10 mx-10 md:mx-20 lg:mx-36'>
        <div id="print-area" className="resume-container">
                <ResumePreview/>
            </div>
            </div>
    </ResumeInfoContext.Provider>
  )
}

export default ViewResume