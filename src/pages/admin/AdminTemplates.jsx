import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { AdminApi } from "@/service/AdminApi";
import {
  LayoutTemplate,
  CheckCircle2,
  XCircle,
  Loader2,
  Star,
  Edit,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminTemplates() {
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || "";
  const userId = user?.id || "";

  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState([]);

  // Edit Modal State
  const [editTpl, setEditTpl] = useState(null);
  const [tier, setTier] = useState("FREE");
  const [category, setCategory] = useState("Modern");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const data = await AdminApi.getTemplates(userEmail, userId);
      setTemplates(data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) fetchTemplates();
  }, [userEmail, userId]);

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    if (!editTpl) return;

    setUpdating(true);
    try {
      await AdminApi.updateTemplate(userEmail, userId, editTpl.id, {
        tier,
        category,
        isFeatured,
        isActive,
      });
      toast.success(`Template ${editTpl.name} settings updated.`);
      setEditTpl(null);
      fetchTemplates();
    } catch (err) {
      toast.error(err.message || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <LayoutTemplate className="w-6 h-6 text-amber-400" /> Resume Template Registry & Controls
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage template availability, feature badges, required subscription tiers, and ATS optimization ratings.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
          Total Registered Templates: <strong className="text-amber-400">{templates.length}</strong>
        </div>
      </div>

      {/* Templates Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-3.5 pl-4">Template Name</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Required Tier</th>
                  <th className="p-3.5 text-center">ATS Rating</th>
                  <th className="p-3.5 text-center">Featured</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-amber-400" />
                      Loading template registry...
                    </td>
                  </tr>
                ) : templates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No templates found in registry.
                    </td>
                  </tr>
                ) : (
                  templates.map((tpl) => (
                    <tr key={tpl.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 pl-4">
                        <div className="font-bold text-slate-200">{tpl.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">ID: {tpl.id}</div>
                      </td>

                      <td className="p-3.5 text-slate-300">{tpl.category || "Modern"}</td>

                      <td className="p-3.5">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            tpl.tier === "PREMIUM"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : tpl.tier === "PRO"
                              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {tpl.tier || "FREE"}
                        </span>
                      </td>

                      <td className="p-3.5 text-center">
                        <span className="font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {tpl.atsScore || 95}%
                        </span>
                      </td>

                      <td className="p-3.5 text-center">
                        {tpl.isFeatured ? (
                          <Star className="w-4 h-4 text-amber-400 fill-amber-400 mx-auto" />
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      <td className="p-3.5 text-center">
                        {tpl.isActive !== false ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <XCircle className="w-3 h-3" /> Disabled
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 text-right pr-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditTpl(tpl);
                            setTier(tpl.tier || "FREE");
                            setCategory(tpl.category || "Modern");
                            setIsFeatured(!!tpl.isFeatured);
                            setIsActive(tpl.isActive !== false);
                          }}
                          className="h-7 text-xs text-amber-400 hover:text-amber-300 hover:bg-slate-800"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1" /> Configure
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Template Modal */}
      {editTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <LayoutTemplate className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Configure Template</h3>
                <p className="text-xs text-slate-400">{editTpl.name} ({editTpl.id})</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-slate-400 mb-1 block">Required Subscription Tier:</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:border-amber-500"
                >
                  <option value="FREE">FREE (Accessible to all users)</option>
                  <option value="PRO">PRO (Pro or Premium subscribers)</option>
                  <option value="PREMIUM">PREMIUM (Premium subscribers only)</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-slate-400 mb-1 block">Template Category:</label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-200"
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium text-slate-300">Featured Template Badge:</span>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-medium text-slate-300">Active in User Gallery:</span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditTpl(null)}
                className="border-slate-800 text-slate-300"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveTemplate}
                disabled={updating}
                className="bg-amber-600 hover:bg-amber-500 text-white"
              >
                {updating && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />} Save Template
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
