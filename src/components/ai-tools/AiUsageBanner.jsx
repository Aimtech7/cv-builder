import React, { useEffect, useState } from "react";
import { AiApi } from "@/service/AiApi.js";
import { Sparkles, Activity } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function AiUsageBanner({ userId = "default_user" }) {
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    AiApi.getUsage(userId)
      .then((data) => setUsage(data))
      .catch((err) => console.error("Error fetching AI usage:", err));
  }, [userId]);

  if (!usage) return null;

  const percentage = Math.min(100, Math.round((usage.usedCount / usage.limit) * 100));

  return (
    <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-primary/20 text-primary rounded-xl">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-slate-100">
            <span>AI Credits Allowance</span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/20 text-primary font-semibold uppercase">
              {usage.plan} Plan
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {usage.usedCount} of {usage.limit} AI operations used this billing cycle.
          </p>
        </div>
      </div>

      <div className="w-full md:w-64 space-y-1.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-500 font-medium">Usage Progress</span>
          <span className="font-bold text-primary">{percentage}%</span>
        </div>
        <Progress value={percentage} className="h-2 bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

export default AiUsageBanner;
