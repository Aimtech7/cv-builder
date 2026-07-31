import React, { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
  X,
  Upload,
  Sparkles,
  Move,
  Circle,
  Square,
  Image as ImageIcon,
} from 'lucide-react';

export default function ImageCropPreviewModal({
  open,
  onClose,
  initialImageSrc,
  onCropComplete,
}) {
  const [imageSrc, setImageSrc] = useState(initialImageSrc || '');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [cropShape, setCropShape] = useState('circle'); // 'circle' | 'square'
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Sync initial image src when opened
  useEffect(() => {
    if (open) {
      setImageSrc(initialImageSrc || '');
      setZoom(1);
      setRotation(0);
      setPanX(0);
      setPanY(0);
    }
  }, [open, initialImageSrc]);

  // File type & size validation
  const validateAndLoadFile = (file) => {
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      toast.error('Invalid file format. Please select a PNG, JPG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit. Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        setImageSrc(result);
        setZoom(1);
        setRotation(0);
        setPanX(0);
        setPanY(0);
        toast.success('Photo loaded! You can zoom, rotate, and position it.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndLoadFile(file);
  };

  // Render crop preview onto canvas
  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;

    img.onload = () => {
      const size = 300;
      canvas.width = size;
      canvas.height = size;

      ctx.clearRect(0, 0, size, size);

      // Save context state
      ctx.save();

      // Move to center
      ctx.translate(size / 2 + panX, size / 2 + panY);

      // Rotate
      ctx.rotate((rotation * Math.PI) / 180);

      // Scale
      ctx.scale(zoom, zoom);

      // Draw image centered
      const drawWidth = img.width;
      const drawHeight = img.height;
      // Calculate scale to cover canvas
      const minScale = Math.max(size / drawWidth, size / drawHeight);
      const scaledW = drawWidth * minScale;
      const scaledH = drawHeight * minScale;

      ctx.drawImage(img, -scaledW / 2, -scaledH / 2, scaledW, scaledH);

      ctx.restore();
    };
  }, [imageSrc, zoom, rotation, panX, panY, cropShape]);

  // Handle Dragging
  const handleMouseDown = (e) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - panX, y: e.clientY - panY };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPanX(e.clientX - dragStartRef.current.x);
    setPanY(e.clientY - dragStartRef.current.y);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleApply = () => {
    if (!canvasRef.current || !imageSrc) {
      toast.error('No photo selected to crop');
      return;
    }

    try {
      const canvas = canvasRef.current;
      const croppedDataUrl = canvas.toDataURL('image/png', 0.92);
      onCropComplete(croppedDataUrl);
      toast.success('Profile photo cropped & saved!');
      onClose();
    } catch (err) {
      console.error('Crop export error:', err);
      toast.error('Failed to crop photo. Try another image.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <ImageIcon className="w-5 h-5 text-primary" /> Profile Photo Crop & Preview
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Adjust position, rotation, and zoom to frame your headshot perfectly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Main Cropping Viewport */}
          <div className="relative w-full aspect-square max-w-[260px] mx-auto bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-800 shadow-inner flex items-center justify-center cursor-move select-none group">
            {imageSrc ? (
              <>
                <canvas
                  ref={canvasRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  className={`w-full h-full object-contain ${
                    cropShape === 'circle' ? 'rounded-full' : 'rounded-lg'
                  }`}
                />

                {/* Overlaid Mask Guide */}
                <div
                  className={`absolute inset-0 pointer-events-none border-2 border-primary/60 transition-all ${
                    cropShape === 'circle' ? 'rounded-full' : 'rounded-lg'
                  }`}
                />

                {/* Drag Hint Overlay */}
                <div className="absolute top-2 right-2 px-2 py-1 bg-slate-900/80 backdrop-blur-xs text-[10px] text-slate-300 font-medium rounded-md flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  <Move className="w-3 h-3 text-primary" /> Drag to pan
                </div>
              </>
            ) : (
              <div className="text-center p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-200">No photo selected</p>
                  <p className="text-[11px] text-slate-400">PNG, JPG, or WEBP (Max 5MB)</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs bg-primary hover:bg-primary/90 text-white"
                >
                  Choose Photo
                </Button>
              </div>
            )}
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
          />

          {imageSrc && (
            <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              {/* Controls Row 1: Mask Shape & Replace Photo */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCropShape('circle')}
                    className={`px-2 py-1 rounded-md flex items-center gap-1 text-[11px] font-medium transition-colors ${
                      cropShape === 'circle'
                        ? 'bg-primary text-primary-foreground shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Circle className="w-3 h-3" /> Circle
                  </button>
                  <button
                    type="button"
                    onClick={() => setCropShape('square')}
                    className={`px-2 py-1 rounded-md flex items-center gap-1 text-[11px] font-medium transition-colors ${
                      cropShape === 'square'
                        ? 'bg-primary text-primary-foreground shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Square className="w-3 h-3" /> Square
                  </button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] h-7 gap-1"
                >
                  <Upload className="w-3 h-3" /> Change Image
                </Button>
              </div>

              {/* Controls Row 2: Zoom Slider */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1"><ZoomOut className="w-3 h-3" /> Zoom</span>
                  <span>{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.05}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              {/* Controls Row 3: Rotation */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">Rotate</span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRotation((prev) => (prev - 90 + 360) % 360)}
                    className="h-7 w-7 p-0"
                    title="Rotate left 90°"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </Button>
                  <span className="text-xs font-mono text-slate-500 w-10 text-center">{rotation}°</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRotation((prev) => (prev + 90) % 360)}
                    className="h-7 w-7 p-0"
                    title="Rotate right 90°"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
            <X className="w-3.5 h-3.5 mr-1" /> Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleApply}
            disabled={!imageSrc}
            className="text-xs bg-primary hover:bg-primary/90 text-white gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Save Cropped Headshot
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
