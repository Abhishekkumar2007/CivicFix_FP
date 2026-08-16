import React, { useRef, useState } from 'react'
import { UploadCloud, X, ImagePlus } from 'lucide-react'
import { toast } from 'sonner'
import { validateImageFile } from '../../utils/validators'
import { classNames } from '../../utils/helpers'

export default function ImageUploader({ images, onChange, max = 5 }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  function handleFiles(fileList) {
    const files = Array.from(fileList)
    const room = max - images.length
    if (room <= 0) { toast.error(`You can upload up to ${max} images.`); return }
    const accepted = []
    for (const file of files.slice(0, room)) {
      const err = validateImageFile(file)
      if (err) { toast.error(err); continue }
      accepted.push({ file, url: URL.createObjectURL(file), id: `${file.name}-${Date.now()}-${Math.random()}` })
    }
    if (accepted.length) onChange([...images, ...accepted])
  }

  function removeImage(id) {
    onChange(images.filter((img) => img.id !== id))
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click() }}
        className={classNames(
          'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          dragging ? 'border-civic-500 bg-civic-50 dark:bg-civic-950/30' : 'border-slate-300 hover:border-civic-400 dark:border-slate-700'
        )}
      >
        <UploadCloud className="h-8 w-8 text-slate-400" />
        <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">Drag & drop photos, or click to browse</p>
        <p className="mt-1 text-xs text-slate-400">JPG, PNG or WEBP up to 5MB each — max {max} photos</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
      </div>

      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl">
              <img src={img.url} alt="" className="h-full w-full object-cover" />
              <button
                onClick={(e) => { e.stopPropagation(); removeImage(img.id) }}
                aria-label="Remove image"
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {images.length < max && (
            <button onClick={() => inputRef.current?.click()} className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-civic-400 dark:border-slate-700">
              <ImagePlus className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
