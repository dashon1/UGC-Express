import { useState, useCallback } from 'react'
import { Upload, X, Image as ImageIcon, Video, Music, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface FileUploadProps {
  accept?: string
  maxSize?: number // in bytes
  onUpload: (fileUrl: string, fileData: any) => void
  workflowId?: string
  label?: string
}

export function FileUpload({ 
  accept = 'image/*,video/*,audio/*', 
  maxSize = 100 * 1024 * 1024, // 100MB
  onUpload,
  workflowId,
  label = 'Upload File'
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [fileType, setFileType] = useState<string>('')
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const processFile = async (file: File) => {
    if (file.size > maxSize) {
      alert(`File size must be less than ${maxSize / 1024 / 1024}MB`)
      return
    }

    setFileName(file.name)
    setFileType(file.type)
    setUploading(true)

    try {
      // Create preview for images and videos
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
      }

      // Convert to base64 for upload
      const fileData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      // Call edge function to upload
      const { data, error } = await supabase.functions.invoke('upload-handler', {
        body: {
          fileData,
          fileName: file.name,
          fileType: file.type,
          workflowId
        }
      })

      if (error) throw error

      // Call parent callback with upload result
      onUpload(data.data.publicUrl, data.data.upload)

    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0])
    }
  }, [maxSize, onUpload, workflowId])

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0])
    }
  }

  const clearPreview = () => {
    setPreview(null)
    setFileName('')
    setFileType('')
  }

  const getFileIcon = () => {
    if (fileType.startsWith('image/')) return <ImageIcon className="w-6 h-6" />
    if (fileType.startsWith('video/')) return <Video className="w-6 h-6" />
    if (fileType.startsWith('audio/')) return <Music className="w-6 h-6" />
    return <FileText className="w-6 h-6" />
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-300">{label}</label>
      
      {!preview ? (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-purple-500 bg-purple-500/10'
              : 'border-gray-600 hover:border-gray-500'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept={accept}
            onChange={handleChange}
            disabled={uploading}
          />
          
          <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          
          <label
            htmlFor="file-upload"
            className="cursor-pointer text-purple-400 hover:text-purple-300 font-medium"
          >
            Click to upload
          </label>
          <span className="text-gray-500"> or drag and drop</span>
          
          <p className="text-sm text-gray-500 mt-2">
            Max size: {maxSize / 1024 / 1024}MB
          </p>

          {uploading && (
            <div className="mt-4">
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full animate-pulse w-full"></div>
              </div>
              <p className="text-sm text-gray-400 mt-2">Uploading...</p>
            </div>
          )}
        </div>
      ) : (
        <div className="border border-gray-600 rounded-lg p-4 bg-gray-800/50">
          <div className="flex items-start gap-4">
            {fileType.startsWith('image/') ? (
              <img src={preview} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
            ) : fileType.startsWith('video/') ? (
              <video src={preview} className="w-32 h-32 object-cover rounded-lg" controls />
            ) : (
              <div className="w-32 h-32 bg-gray-700 rounded-lg flex items-center justify-center">
                {getFileIcon()}
              </div>
            )}
            
            <div className="flex-1">
              <p className="text-white font-medium">{fileName}</p>
              <p className="text-sm text-gray-400">{fileType}</p>
              <p className="text-xs text-green-400 mt-2">Uploaded successfully</p>
            </div>

            <button
              onClick={clearPreview}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
