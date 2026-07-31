import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Printer, CheckCircle2, ShieldCheck, Download } from "lucide-react";
import { formatCurrency } from "@/lib/billing/plans";

export default function ReceiptModal({ payment, open, onClose }) {
  if (!payment) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-6 bg-white dark:bg-slate-900 border rounded-2xl shadow-2xl print:shadow-none print:border-none">
        <DialogHeader className="border-b pb-4 flex flex-row items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-primary">AimnexTech</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Paid Receipt
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Payment Confirmation & Summary</p>
          </div>
        </DialogHeader>

        <div className="py-4 space-y-4 text-xs text-slate-700 dark:text-slate-300">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2 border">
            <div className="flex justify-between">
              <span className="text-slate-500">Transaction Ref:</span>
              <span className="font-mono font-semibold">{payment.providerReference || payment.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date:</span>
              <span className="font-medium">
                {payment.paidAt ? new Date(payment.paidAt).toLocaleString() : new Date(payment.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Gateway:</span>
              <span className="font-medium capitalize">{payment.provider || "Paystack"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-medium">{payment.userEmail || payment.userId || "User"}</span>
            </div>
          </div>

          <div className="border-t border-b py-3 space-y-2">
            <div className="flex justify-between font-bold text-sm text-slate-900 dark:text-slate-100">
              <span>Item</span>
              <span>Amount</span>
            </div>
            <div className="flex justify-between">
              <span>{payment.description || `SaaS Plan Subscription (${payment.planId})`}</span>
              <span className="font-semibold">{formatCurrency(payment.amount, payment.currency || "KES")}</span>
            </div>
          </div>

          <div className="flex justify-between items-center text-sm font-extrabold text-slate-900 dark:text-slate-100 pt-1">
            <span>Total Paid:</span>
            <span className="text-base text-primary">{formatCurrency(payment.amount, payment.currency || "KES")}</span>
          </div>

          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-2 text-[11px] text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Verified transaction processed securely via Paystack API.</span>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2 border-t print:hidden">
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5">
            <Printer className="w-4 h-4" /> Print Receipt
          </Button>
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
