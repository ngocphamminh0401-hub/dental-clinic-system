'use client'

import { useRef, useState } from 'react'
import { Upload, Image as ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { treatmentsApi } from '@/lib/api'
import type { UploadResult } from '@/types/treatment'

export function XrayGallery({
  images,
  onChange,
}: {
  images: UploadResult[]
  onChange: (images: UploadResult[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const handleUpload = async (file: File) => {
    setIsUploading(true)
    try {
      const result = await treatmentsApi.uploadImage(file)
      onChange([...images, result])
    } finally {
      setIsUploading(false)
    }
  }

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    void handleUpload(files[0])
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">X-quang & anh lam sang</h3>
        <button
          className="text-xs text-blue-600 hover:underline"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          Tai len
        </button>
      </div>

      <div
        className={cn(
          'mt-3 border border-dashed rounded-md p-4 flex flex-col items-center justify-center gap-2 text-xs text-slate-500',
          isDragging && 'border-blue-400 bg-blue-50',
        )}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <Upload className="h-5 w-5" />
        <div>{isUploading ? 'Dang tai...' : 'Keo tha file anh vao day'}</div>
        <div className="text-[11px]">PNG, JPG, DICOM da chuyen doi</div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="mt-3 grid grid-cols-2 gap-2">
        {images.length === 0 ? (
          <div className="col-span-2 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ImageIcon className="h-4 w-4" />
            Chua co anh
          </div>
        ) : (
          images.map((img) => (
            <div key={img.filename} className="relative rounded-md border overflow-hidden">
              <img src={img.url} alt={img.filename} className="h-28 w-full object-cover" />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
