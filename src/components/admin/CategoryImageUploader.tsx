import { useRef, useState } from 'react'
import { api } from '../../lib/api'
import { toast } from '../common/Toast'

interface Props {
  imageUrl: string
  onChange: (url: string) => void
}

/** Compress and resize an image to a max dimension using Canvas API */
function compressImage(file: File, maxPx = 1000, quality = 0.82): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)
      const { width, height } = img

      let newW = width
      let newH = height
      if (width > maxPx || height > maxPx) {
        if (width > height) {
          newW = maxPx
          newH = Math.round((height / width) * maxPx)
        } else {
          newH = maxPx
          newW = Math.round((width / height) * maxPx)
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = newW
      canvas.height = newH
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, newW, newH)

      canvas.toBlob(
        (blob) => {
          if (!blob) { reject(new Error('Compression failed')); return }
          const result = blob.size < file.size
            ? new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' })
            : file
          resolve(result)
        },
        'image/jpeg',
        quality,
      )
    }

    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load image')) }
    img.src = url
  })
}

export function CategoryImageUploader({ imageUrl, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<'idle' | 'compressing' | 'uploading' | 'done' | 'error'>('idle')

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }

    setStatus('compressing')
    try {
      const compressed = await compressImage(file)
      setStatus('uploading')
      
      const url = await api.uploadProductImage(compressed)
      onChange(url)
      setStatus('done')
      toast.success('Image uploaded successfully!')
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Failed to upload image')
      setStatus('error')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (status === 'compressing' || status === 'uploading') return
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  const remove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange('')
    setStatus('idle')
    if (inputRef.current) inputRef.current.value = ''
  }

  const isUploading = status === 'compressing' || status === 'uploading'

  return (
    <div className="space-y-3">
      {imageUrl ? (
        <div className="relative aspect-[3/4] max-w-[200px] bg-gray-50 border border-gray-100 rounded-xl overflow-hidden group">
          <img src={imageUrl} alt="Category preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 flex items-center justify-center">
            <button
              type="button"
              onClick={remove}
              className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"
            >
              Remove Image
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && inputRef.current?.click()}
          className={`relative border-2 border-dashed transition-all cursor-pointer rounded-xl max-w-[320px] ${
            dragging
              ? 'border-black bg-black/5 scale-[1.01]'
              : isUploading
              ? 'border-gray-200 cursor-not-allowed bg-gray-50'
              : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              if (file) uploadFile(file)
            }}
          />

          <div className="py-8 px-4 flex flex-col items-center gap-2.5 text-center">
            {isUploading ? (
              <>
                <div className="relative w-8 h-8">
                  <div className="absolute inset-0 border-2 border-gray-200 rounded-full" />
                  <div className="absolute inset-0 border-2 border-black border-t-transparent rounded-full animate-spin" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">
                    {status === 'compressing' ? 'Compressing...' : 'Uploading...'}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Please wait</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">Upload Category Image</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    Drag & drop or <span className="text-black font-semibold underline">browse</span>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
