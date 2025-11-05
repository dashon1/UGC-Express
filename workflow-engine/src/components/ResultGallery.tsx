import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Image as ImageIcon, Video, FileText, Download, Copy, Trash2, Play, Eye } from 'lucide-react'

interface Asset {
  id: string
  asset_type: string
  file_name: string
  file_url: string
  preview_url?: string
  metadata?: any
  created_at: string
}

interface ResultGalleryProps {
  user: User
}

export function ResultGallery({ user }: ResultGalleryProps) {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'image' | 'video' | 'text'>('all')
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)

  useEffect(() => {
    loadAssets()
  }, [user])

  const loadAssets = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('asset-manager', {
        body: { action: 'list' }
      })

      if (error) throw error
      setAssets(data.data || [])
    } catch (error) {
      console.error('Error loading assets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    alert('Copied to clipboard!')
  }

  const handleDownload = (url: string, filename: string) => {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleDelete = async (assetId: string) => {
    if (!confirm('Are you sure you want to delete this asset?')) return

    try {
      const { error } = await supabase.functions.invoke('asset-manager', {
        body: { action: 'delete', assetId }
      })

      if (error) throw error
      setAssets(assets.filter(a => a.id !== assetId))
    } catch (error) {
      console.error('Error deleting asset:', error)
      alert('Failed to delete asset')
    }
  }

  const filteredAssets = assets.filter(asset => {
    if (filter === 'all') return true
    return asset.asset_type.startsWith(filter)
  })

  const imageAssets = filteredAssets.filter(a => a.asset_type.startsWith('image'))
  const videoAssets = filteredAssets.filter(a => a.asset_type.startsWith('video'))
  const textAssets = filteredAssets.filter(a => a.asset_type.startsWith('text'))

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-gray-400">Loading assets...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Generated Assets Gallery</h2>
        <div className="flex gap-2">
          {(['all', 'image', 'video', 'text'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-lg transition ${
                filter === type
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
              {type !== 'all' && (
                <span className="ml-2 text-xs bg-gray-800 px-2 py-0.5 rounded">
                  {type === 'image' ? imageAssets.length : type === 'video' ? videoAssets.length : textAssets.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {filteredAssets.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p>No {filter !== 'all' ? filter : ''} assets found</p>
          <p className="text-sm mt-2">Run a workflow to generate content</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Images */}
          {(filter === 'all' || filter === 'image') && imageAssets.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Images ({imageAssets.length})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {imageAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="group relative bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-purple-500 transition"
                  >
                    <img
                      src={asset.file_url}
                      alt={asset.file_name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleDownload(asset.file_url, asset.file_name)}
                        className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedAsset(asset)}
                        className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(asset.id)}
                        className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-3">
                      <p className="text-sm text-white truncate">{asset.file_name}</p>
                      <p className="text-xs text-gray-400">{new Date(asset.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Videos */}
          {(filter === 'all' || filter === 'video') && videoAssets.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Video className="w-5 h-5" />
                Videos ({videoAssets.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videoAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-purple-500 transition"
                  >
                    <video
                      src={asset.file_url}
                      controls
                      className="w-full h-48 bg-black"
                    />
                    <div className="p-3">
                      <p className="text-sm text-white truncate">{asset.file_name}</p>
                      <p className="text-xs text-gray-400">{new Date(asset.created_at).toLocaleDateString()}</p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleDownload(asset.file_url, asset.file_name)}
                          className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm transition flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                        <button
                          onClick={() => handleDelete(asset.id)}
                          className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Text Content */}
          {(filter === 'all' || filter === 'text') && textAssets.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Text Content ({textAssets.length})
              </h3>
              <div className="grid gap-4">
                {textAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-purple-500 transition"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-white font-medium">{asset.file_name}</p>
                        <p className="text-xs text-gray-400">{new Date(asset.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCopy(asset.metadata?.content || '')}
                          className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition"
                          title="Copy"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(asset.id)}
                          className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-gray-900 rounded p-3 text-sm text-gray-300 max-h-32 overflow-y-auto">
                      {asset.metadata?.content || 'No content'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal for viewing asset */}
      {selectedAsset && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setSelectedAsset(null)}>
          <div className="max-w-4xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <img src={selectedAsset.file_url} alt={selectedAsset.file_name} className="w-full h-auto" />
          </div>
        </div>
      )}
    </div>
  )
}
