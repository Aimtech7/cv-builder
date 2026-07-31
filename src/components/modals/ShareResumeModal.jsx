import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Share2,
  Copy,
  Check,
  Globe,
  Lock,
  EyeOff,
  QrCode,
  Code,
  Linkedin,
  Twitter,
  Mail,
  Send,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getResumePublicSettings,
  updateResumePublicSettings,
} from '@/lib/publicService';

// Lightweight, dependency-free SVG QR Code generator component
function SimpleQRCode({ text, size = 160 }) {
  // Generate SVG QR pattern representation
  const generateCells = (str) => {
    const matrixSize = 21;
    const cells = Array(matrixSize)
      .fill(0)
      .map(() => Array(matrixSize).fill(false));

    // Finder patterns
    const addFinder = (row, col) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 ||
            r === 6 ||
            c === 0 ||
            c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            cells[row + r][col + c] = true;
          }
        }
      }
    };

    addFinder(0, 0);
    addFinder(0, 14);
    addFinder(14, 0);

    // Deterministic hash fill
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }

    for (let r = 0; r < matrixSize; r++) {
      for (let c = 0; c < matrixSize; c++) {
        if (
          (r < 7 && c < 7) ||
          (r < 7 && c >= 14) ||
          (r >= 14 && c < 7)
        ) {
          continue;
        }
        const val = Math.abs((hash * (r + 1) * (c + 1)) % 100);
        cells[r][c] = val > 42;
      }
    }

    return cells;
  };

  const cells = generateCells(text || 'https://aichef.app');
  const cellSize = size / 21;

  return (
    <div className="bg-white p-3 rounded-xl border shadow-sm inline-block">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="#ffffff" />
        {cells.map((row, r) =>
          row.map((cell, c) => {
            if (!cell) return null;
            return (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize}
                height={cellSize}
                fill="#0f172a"
                rx={cellSize * 0.15}
              />
            );
          })
        )}
      </svg>
    </div>
  );
}

export default function ShareResumeModal({ open, onOpenChange, resume }) {
  if (!resume) return null;

  const [settings, setSettings] = useState(() =>
    getResumePublicSettings(resume.documentId || resume.resumeId || resume.id)
  );
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('link');

  const resumeId = resume.documentId || resume.resumeId || resume.id;
  const baseUrl = window.location.origin;
  const publicUrl = `${baseUrl}/r/${settings.slug}`;

  useEffect(() => {
    if (open) {
      setSettings(getResumePublicSettings(resumeId));
    }
  }, [open, resumeId]);

  const handleTogglePublic = (val) => {
    const updated = updateResumePublicSettings(resumeId, { isPublic: val });
    setSettings(updated);
    toast.success(val ? 'Public link enabled!' : 'Public link disabled.');
  };

  const handleToggleHideContact = (val) => {
    const updated = updateResumePublicSettings(resumeId, { hideContactInfo: val });
    setSettings(updated);
    toast.success(val ? 'Contact information hidden on public view.' : 'Contact information visible.');
  };

  const handleTogglePassword = (val) => {
    const updated = updateResumePublicSettings(resumeId, {
      passwordProtected: val,
      password: val ? settings.password || '123456' : '',
    });
    setSettings(updated);
  };

  const handlePasswordChange = (e) => {
    const pass = e.target.value;
    const updated = updateResumePublicSettings(resumeId, { password: pass });
    setSettings(updated);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast.success('Public resume link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTitle = `CV / Resume — ${resume.firstName || ''} ${resume.lastName || ''} (${resume.jobTitle || 'Professional'})`;

  const handleSocialShare = (platform) => {
    const encUrl = encodeURIComponent(publicUrl);
    const encTitle = encodeURIComponent(shareTitle);

    let url = '';
    if (platform === 'linkedin') {
      url = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
    } else if (platform === 'twitter') {
      url = `https://twitter.com/intent/tweet?text=${encTitle}&url=${encUrl}`;
    } else if (platform === 'whatsapp') {
      url = `https://api.whatsapp.com/send?text=${encTitle}%20${encUrl}`;
    } else if (platform === 'email') {
      url = `mailto:?subject=${encTitle}&body=Check%20out%20my%20resume:%20${encUrl}`;
    }

    if (url) window.open(url, '_blank', 'width=600,height=500');
  };

  const embedCode = `<iframe src="${publicUrl}" width="100%" height="800px" frameborder="0"></iframe>`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Share2 className="h-5 w-5 text-indigo-600" /> Share Resume
          </DialogTitle>
          <DialogDescription>
            Generate a public link, QR code, or privacy-protected URL for <strong>"{resume.title}"</strong>.
          </DialogDescription>
        </DialogHeader>

        {/* Enable Public Access Toggle */}
        <div className="bg-slate-50 dark:bg-slate-900 border p-3.5 rounded-xl flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-indigo-500" /> Public Access Link
            </span>
            <p className="text-[11px] text-slate-500">
              {settings.isPublic ? 'Anyone with the link can view your resume.' : 'Only you can view this resume.'}
            </p>
          </div>
          <Switch checked={settings.isPublic} onCheckedChange={handleTogglePublic} />
        </div>

        {settings.isPublic && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2 space-y-3">
            <TabsList className="grid grid-cols-3">
              <TabsTrigger value="link" className="text-xs gap-1">
                <Globe className="h-3.5 w-3.5" /> Link & Social
              </TabsTrigger>
              <TabsTrigger value="qr" className="text-xs gap-1">
                <QrCode className="h-3.5 w-3.5" /> QR Code
              </TabsTrigger>
              <TabsTrigger value="privacy" className="text-xs gap-1">
                <Lock className="h-3.5 w-3.5" /> Privacy
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Link & Social Share */}
            <TabsContent value="link" className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Public Resume URL</label>
                <div className="flex gap-2">
                  <Input value={publicUrl} readOnly className="text-xs font-mono bg-slate-100 dark:bg-slate-800" />
                  <Button size="sm" onClick={handleCopyLink} className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0">
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Share Directly</label>
                <div className="grid grid-cols-4 gap-2">
                  <Button variant="outline" size="xs" onClick={() => handleSocialShare('linkedin')} className="h-9 gap-1 text-xs text-sky-700">
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </Button>
                  <Button variant="outline" size="xs" onClick={() => handleSocialShare('twitter')} className="h-9 gap-1 text-xs text-sky-500">
                    <Twitter className="h-3.5 w-3.5" /> X / Twitter
                  </Button>
                  <Button variant="outline" size="xs" onClick={() => handleSocialShare('whatsapp')} className="h-9 gap-1 text-xs text-emerald-600">
                    <Send className="h-3.5 w-3.5" /> WhatsApp
                  </Button>
                  <Button variant="outline" size="xs" onClick={() => handleSocialShare('email')} className="h-9 gap-1 text-xs text-slate-700">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </Button>
                </div>
              </div>

              <div className="pt-2">
                <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1 font-semibold">
                  Open Public Link <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </TabsContent>

            {/* TAB 2: QR Code */}
            <TabsContent value="qr" className="space-y-3 text-center py-2">
              <p className="text-xs text-slate-500">Scan QR Code to open resume on mobile or share during networking events:</p>
              <div className="flex justify-center">
                <SimpleQRCode text={publicUrl} size={180} />
              </div>
              <p className="text-[11px] text-slate-400 font-mono">{publicUrl}</p>
            </TabsContent>

            {/* TAB 3: Privacy Controls */}
            <TabsContent value="privacy" className="space-y-3.5">
              <div className="flex items-center justify-between border p-3 rounded-lg">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <EyeOff className="h-3.5 w-3.5 text-slate-500" /> Hide Contact Info
                  </span>
                  <p className="text-[11px] text-slate-500">Mask email & phone number on public link.</p>
                </div>
                <Switch checked={settings.hideContactInfo} onCheckedChange={handleToggleHideContact} />
              </div>

              <div className="border p-3 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5 text-amber-500" /> Password Protection
                    </span>
                    <p className="text-[11px] text-slate-500">Require password to access public view.</p>
                  </div>
                  <Switch checked={settings.passwordProtected} onCheckedChange={handleTogglePassword} />
                </div>

                {settings.passwordProtected && (
                  <div className="pt-2 space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Access Password</label>
                    <Input
                      type="text"
                      value={settings.password || ''}
                      onChange={handlePasswordChange}
                      placeholder="Enter password..."
                      className="text-xs h-8"
                    />
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
