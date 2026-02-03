"use client";

import { useCallback } from "react";
import { generateReactHelpers } from "@uploadthing/react";
import type { OurFileRouter } from "@/lib/uploadthing";
import { Button } from "@/components/ui/button";
import { Upload, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

const { useUploadThing } = generateReactHelpers<OurFileRouter>();

interface FileUploadProps {
  endpoint: keyof OurFileRouter;
  onUploadComplete: (url: string) => void;
  onUploadError?: (error: Error) => void;
  multiple?: boolean;
  maxFiles?: number;
  accept?: string;
  disabled?: boolean;
}

export function FileUpload({
  endpoint,
  onUploadComplete,
  onUploadError,
  multiple = false,
  disabled = false,
}: FileUploadProps) {
  const { startUpload, isUploading } = useUploadThing(endpoint, {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        onUploadComplete(res[0].url);
        toast.success("อัปโหลดไฟล์สำเร็จ");
      }
    },
    onUploadError: (error) => {
      toast.error(`อัปโหลดไฟล์ไม่สำเร็จ: ${error.message}`);
      onUploadError?.(error);
    },
  });

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      await startUpload(Array.from(files));
    },
    [startUpload]
  );

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        onChange={handleFileChange}
        disabled={isUploading || disabled}
        multiple={multiple}
        className="hidden"
        id={`file-upload-${endpoint}`}
      />
      <label htmlFor={`file-upload-${endpoint}`}>
        <Button
          type="button"
          variant="outline"
          disabled={isUploading || disabled}
          asChild
        >
          <span>
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                กำลังอัปโหลด...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                เลือกไฟล์
              </>
            )}
          </span>
        </Button>
      </label>
    </div>
  );
}

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onClear?: () => void;
  disabled?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  onClear,
  disabled = false,
}: ImageUploadProps) {
  const { startUpload, isUploading } = useUploadThing("roomImage", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        onChange(res[0].url);
        toast.success("อัปโหลดรูปภาพสำเร็จ");
      }
    },
    onUploadError: (error) => {
      toast.error(`อัปโหลดรูปภาพไม่สำเร็จ: ${error.message}`);
    },
  });

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      await startUpload(Array.from(files));
    },
    [startUpload]
  );

  if (value) {
    return (
      <div className="relative inline-block">
        <img
          src={value}
          alt="Uploaded"
          className="w-32 h-32 object-cover rounded-lg border"
        />
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 disabled:opacity-50"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        onChange={handleFileChange}
        disabled={isUploading || disabled}
        accept="image/*"
        className="hidden"
        id="image-upload"
      />
      <label htmlFor="image-upload">
        <Button
          type="button"
          variant="outline"
          disabled={isUploading || disabled}
          asChild
        >
          <span>
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                กำลังอัปโหลด...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                อัปโหลดรูปภาพ
              </>
            )}
          </span>
        </Button>
      </label>
    </div>
  );
}

export function LogoUpload({
  value,
  onChange,
  onClear,
  disabled = false,
}: ImageUploadProps) {
  const { startUpload, isUploading } = useUploadThing("dormitoryLogo", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        onChange(res[0].url);
        toast.success("อัปโหลดโลโก้สำเร็จ");
      }
    },
    onUploadError: (error) => {
      toast.error(`อัปโหลดโลโก้ไม่สำเร็จ: ${error.message}`);
    },
  });

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      await startUpload(Array.from(files));
    },
    [startUpload]
  );

  if (value) {
    return (
      <div className="relative inline-block">
        <img
          src={value}
          alt="Logo"
          className="w-32 h-32 object-contain rounded-lg border bg-white p-2"
        />
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 disabled:opacity-50"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        onChange={handleFileChange}
        disabled={isUploading || disabled}
        accept="image/*"
        className="hidden"
        id="logo-upload"
      />
      <label htmlFor="logo-upload">
        <Button
          type="button"
          variant="outline"
          disabled={isUploading || disabled}
          asChild
        >
          <span>
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                กำลังอัปโหลด...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                อัปโหลดโลโก้
              </>
            )}
          </span>
        </Button>
      </label>
    </div>
  );
}
