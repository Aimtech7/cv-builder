import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sparkles, LoaderCircle, Check, X, RefreshCw, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { AiApi } from "@/service/AiApi.js";

export function AIWritingAssistant({ text = "", onApply, label = "AI Assist", size = "sm" }) {
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeAction, setActiveAction] = useState("");
  const [improvedText, setImprovedText] = useState("");

  const handleAction = async (actionType, actionLabel) => {
    if (!text || text.trim().length === 0) {
      toast.error("Please enter some text first before using AI assistance.");
      return;
    }

    setLoading(true);
    setActiveAction(actionLabel);

    try {
      const result = await AiApi.improveText(text, actionType);
      setImprovedText(result || text);
      setModalOpen(true);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "AI text assistance failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = () => {
    if (onApply) {
      onApply(improvedText);
    }
    setModalOpen(false);
    toast.success("AI improvement applied!");
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size={size}
            disabled={loading}
            className="border-primary/40 text-primary hover:bg-primary/5 dark:hover:bg-primary/10 gap-1.5"
          >
            {loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>{label}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-xs text-slate-500 font-normal">
            Enhance Text with AI
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => handleAction("improve", "Improve Writing")} className="cursor-pointer gap-2">
            <Wand2 className="h-3.5 w-3.5 text-primary" />
            <span>Improve Tone & Style</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction("shorten", "Make Short & Concise")} className="cursor-pointer gap-2">
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            <span>Make Concise</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction("professional", "Make Professional")} className="cursor-pointer gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Executive Professional</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction("bullets", "Turn into Bullets")} className="cursor-pointer gap-2">
            <Wand2 className="h-3.5 w-3.5 text-primary" />
            <span>Format as Bullets</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction("grammar", "Fix Grammar")} className="cursor-pointer gap-2">
            <Check className="h-3.5 w-3.5 text-green-600" />
            <span>Fix Grammar & Spelling</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Review Changes Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              AI Suggestion — {activeAction}
            </DialogTitle>
            <DialogDescription>
              Review the AI-generated suggestion before applying it to your resume.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-2">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Original Text</div>
              <div className="p-3 bg-slate-100 dark:bg-slate-800/60 rounded-lg text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-36 overflow-y-auto border border-slate-200 dark:border-slate-800">
                {text}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>AI Suggested Text</span>
                <span className="text-[10px] text-green-600 font-medium">Fact-Preserved</span>
              </div>
              <div className="p-3 bg-primary/5 dark:bg-primary/10 rounded-lg text-xs text-slate-900 dark:text-slate-100 whitespace-pre-wrap max-h-48 overflow-y-auto border border-primary/30">
                {improvedText}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              <X className="h-4 w-4 mr-1" />
              Reject & Keep Original
            </Button>
            <Button size="sm" onClick={handleAccept} className="bg-primary text-white">
              <Check className="h-4 w-4 mr-1" />
              Apply AI Suggestion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AIWritingAssistant;
