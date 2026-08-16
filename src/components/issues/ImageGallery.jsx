import React, { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { classNames } from '../../utils/helpers'

export default function ImageGallery({ images = [] }) {
  const [active, setActive] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)

  const next = useCallback(() => setActive((a) => (a + 1) % images.length), [images.length])
  const prev = useCallback(() => setActive((a) => (a - 1 + images.length) % images.length), [images.length])

  useEffect(() => {
    if (!fullscreen) return
    function onKey(e) {
      if (e.key === 'Escape') setFullscreen(false)
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [fullscreen, next, prev])

  if (!images.length) return null

  return (
    <div>
      <button onClick={() => setFullscreen(true)} className="block w-full overflow-hidden rounded-2xl">
        <img src={images[active]} alt={`Issue photo ${active + 1}`} className="h-72 w-full object-cover sm:h-96" />
      </button>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1}`}
              className={classNames('h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2', active === i ? 'border-civic-600' : 'border-transparent opacity-70')}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {createPortal(
        <AnimatePresence>
          {fullscreen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4">
              <button onClick={() => setFullscreen(false)} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
                <X className="h-6 w-6" />
              </button>
              {images.length > 1 && (
                <button onClick={prev} aria-label="Previous image" className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}
              <motion.img key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={images[active]} alt="" className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain" />
              {images.length > 1 && (
                <button onClick={next} aria-label="Next image" className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  )
}
