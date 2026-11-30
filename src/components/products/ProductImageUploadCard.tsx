import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";

interface Props {
  imageUrl: string;
  imageFile: File | undefined;
  onFileSelect: (file: File) => void;
  onRemoveImage: () => void;
}

export const ProductImageUploadCard: React.FC<Props> = ({
  imageUrl,
  imageFile,
  onFileSelect,
  onRemoveImage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [objectUrl, setObjectUrl] = useState<string>("");

  useEffect(() => {
    if (!imageFile) {
      setObjectUrl("");
      return;
    }
    const nextUrl = URL.createObjectURL(imageFile);
    setObjectUrl(nextUrl);
    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [imageFile]);

  const previewSrc = imageFile ? objectUrl : imageUrl;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700/80 p-6 shadow-sm">
      <h2 className="text-base font-bold text-gray-800 dark:text-white mb-4 pb-2 border-b border-gray-100 dark:border-gray-700/80">
        Fotografía del Producto
      </h2>
      <div className="space-y-4">
        {previewSrc ? (
          <div className="relative border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
            <Image
              src={previewSrc}
              alt="Preview"
              width={400}
              height={224}
              unoptimized
              className="max-h-56 w-auto object-contain rounded-lg"
            />
            <button
              type="button"
              onClick={onRemoveImage}
              className="absolute top-2 right-2 bg-white/90 hover:bg-white text-gray-700 dark:bg-gray-800/90 dark:hover:bg-gray-800 dark:text-gray-200 p-1.5 rounded-full shadow border border-gray-200 dark:border-gray-700 transition"
            >
              ✕
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-brand-500 dark:hover:border-brand-400 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-gray-50/50 dark:bg-gray-900/50 hover:bg-brand-50/20 dark:hover:bg-brand-950/20 transition group"
          >
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition">
              Haz clic para subir o arrastra una imagen
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500 mt-1">PNG, JPG, WEBP hasta 5MB</span>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
          }}
        />
      </div>
    </div>
  );
};
