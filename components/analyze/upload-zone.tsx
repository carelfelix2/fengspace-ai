"use client";

import { useCallback, useState, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Upload, X, ImageIcon, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface UploadZoneProps {
  onFileSelect: (file: File | null) => void;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export function UploadZone({ onFileSelect }: UploadZoneProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback(
    (file: File): boolean => {
      setError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError("Invalid file type. Please upload JPG, PNG, or WEBP.");
        return false;
      }

      if (file.size > MAX_SIZE) {
        setError("File is too large. Maximum size is 10MB.");
        return false;
      }

      return true;
    },
    []
  );

  const handleFile = useCallback(
    (file: File) => {
      if (!validateFile(file)) {
        if (preview) {
          URL.revokeObjectURL(preview);
        }
        setPreview(null);
        onFileSelect(null);
        return;
      }

      if (preview) {
        URL.revokeObjectURL(preview);
      }

      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      onFileSelect(file);
    },
    [validateFile, preview, onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleRemove = useCallback(() => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setError(null);
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [preview, onFileSelect]);

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Room Photo</label>

      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !preview && inputRef.current?.click()}
        className={cn(
          "relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors duration-200",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.02]"
            : preview
              ? "border-primary/30 bg-primary/[0.02]"
              : "border-border hover:border-primary/40 hover:bg-muted/50"
        )}
        whileHover={!preview ? { scale: 1.01, borderColor: "hsl(var(--primary) / 0.4)" } : {}}
        whileTap={!preview ? { scale: 0.99 } : {}}
        animate={
          isDragging
            ? { scale: 1.02, borderColor: "hsl(var(--primary) / 0.8)" }
            : {}
        }
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={handleInputChange}
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <div className="relative mx-auto aspect-video max-h-[400px] w-full max-w-2xl overflow-hidden rounded-xl">
                <Image
                  src={preview}
                  alt="Room preview"
                  fill
                  className="object-contain"
                />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background hover:text-foreground"
              >
                <X className="size-4" />
              </button>
              <p className="mt-3 text-xs text-muted-foreground">
                Click or drag to replace
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.div
                className="flex size-14 items-center justify-center rounded-2xl bg-primary/10"
                animate={
                  isDragging
                    ? { scale: 1.1 }
                    : { scale: 1 }
                }
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Upload className="size-6 text-primary" />
              </motion.div>
              <div>
                <p className="text-sm font-medium">
                  <span className="text-primary">Click to upload</span> or drag
                  and drop
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, or WEBP — up to 10MB
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File info hint */}
      <AnimatePresence>
        {!preview && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <ImageIcon className="size-3.5" />
            Supported: JPG, PNG, WEBP (max 10MB)
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
