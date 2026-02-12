import { useState, useRef, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AIIllustrationGeneratorProps {
  user: User;
}

const STYLE_PRESETS = [
  { id: 'Corporate Professional', name: 'Corporate Professional', description: 'Clean, professional business style' },
  { id: 'Playful & Fun', name: 'Playful & Fun', description: 'Energetic and cheerful aesthetics' },
  { id: 'Tech Modern', name: 'Tech Modern', description: 'Sleek, futuristic technology theme' },
  { id: 'Vintage Classic', name: 'Vintage Classic', description: 'Retro, nostalgic vintage elements' },
  { id: 'Minimal Clean', name: 'Minimal Clean', description: 'Simple, understated elegance' },
  { id: 'Creative Art', name: 'Creative Art', description: 'Artistic and expressive look' },
  { id: 'Friendly Approachable', name: 'Friendly Approachable', description: 'Warm, welcoming personality' },
  { id: 'Premium Luxury', name: 'Premium Luxury', description: 'High-end, sophisticated look' },
];

const CREDITS_PER_VARIATION = 2;

export default function AIIllustrationGenerator({ user }: AIIllustrationGeneratorProps) {
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [baseImageFile, setBaseImageFile] = useState<File | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>('Corporate Professional');
  const [customVariation, setCustomVariation] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3B82F6');
  const [secondaryColor, setSecondaryColor] = useState('#8B5CF6');
  const [variationCount, setVariationCount] = useState(3);
  const [generatedVariations, setGeneratedVariations] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    if (file && file.type.startsWith('image/')) {
      setBaseImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setBaseImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    } else {
      setError('Please select a valid image file (PNG, JPG)');
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleGenerate = async () => {
    if (!baseImage) {
      setError('Please upload a base image first');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedVariations([]);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-illustration-generator', {
        body: {
          baseImage,
          style: selectedStyle,
          customVariation,
          primaryColor,
          secondaryColor,
          variationCount
        }
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data?.error) {
        throw new Error(data.error.message);
      }

      if (data?.data?.variations) {
        setGeneratedVariations(data.data.variations);
      } else {
        throw new Error('No variations generated');
      }
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Failed to generate variations');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (url: string, index: number) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `variation-${index + 1}-${selectedStyle.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const totalCredits = variationCount * CREDITS_PER_VARIATION;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AI Illustration Generator</h1>
          <p className="mt-2 text-gray-600">Create stunning character variations with AI-powered style controls</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            {/* Upload Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">1. Upload Base Image</h2>
              <p className="text-sm text-gray-500 mb-4">Upload your character or mascot to create variations</p>
              
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
                <div className="flex flex-col items-center">
                  <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-gray-600">
                    <span className="text-blue-600 font-medium">Drag & drop</span> your image here, or{' '}
                    <span className="text-blue-600 font-medium">click to browse</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-2">Supports PNG, JPG up to 10MB</p>
                </div>
              </div>
            </div>

            {/* Style & Variations */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">2. Style & Variations</h2>
              <p className="text-sm text-gray-500 mb-4">Select a preset or add custom variations (or both)</p>
              
              <div className="mb-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Preset Styles</label>
                <div className="grid grid-cols-2 gap-3">
                  {STYLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setSelectedStyle(preset.id)}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        selectedStyle === preset.id
                          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-medium text-sm text-gray-900">{preset.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{preset.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Custom Variations</label>
                <textarea
                  value={customVariation}
                  onChange={(e) => setCustomVariation(e.target.value)}
                  placeholder="Type custom variations (separate with comma)..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={3}
                />
                <p className="text-xs text-gray-400 mt-1">Examples:</p>
                <p className="text-xs text-gray-400">- Happy, grin, waving hello, sitting pose</p>
              </div>
            </div>

            {/* Color Preferences */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">3. Color Preferences</h2>
              <p className="text-sm text-gray-500 mb-4">Set primary and secondary brand colors</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Primary Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-gray-300"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Secondary Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-gray-300"
                    />
                    <input
                      type="text"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm uppercase"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Generation Controls */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block">Number of Variations</label>
                </div>
                <select
                  value={variationCount}
                  onChange={(e) => setVariationCount(Number(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>1 Variation</option>
                  <option value={2}>2 Variations</option>
                  <option value={3}>3 Variations</option>
                  <option value={4}>4 Variations</option>
                  <option value={5}>5 Variations</option>
                </select>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="text-sm text-gray-600">Cost Estimation</div>
                <div className="text-2xl font-bold text-blue-600">{totalCredits} Credits</div>
                <div className="text-xs text-gray-500">{variationCount} variations x {CREDITS_PER_VARIATION} credits each</div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!baseImage || isGenerating}
                className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all ${
                  !baseImage || isGenerating
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'
                }`}
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating Variations...
                  </span>
                ) : (
                  `Generate ${variationCount} Variations (${totalCredits} credits)`
                )}
              </button>

              <div className="text-center mt-2 text-xs text-gray-500">
                Available credits: 4
              </div>

              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Preview & Results */}
          <div className="space-y-6">
            {/* Base Image Preview */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Base Image Preview</h2>
              <p className="text-sm text-gray-500 mb-4">Your uploaded character/mascot</p>
              
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                {baseImage ? (
                  <img src={baseImage} alt="Base" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-gray-400 text-center p-8">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p>No image uploaded</p>
                  </div>
                )}
              </div>
            </div>

            {/* Selected Styles Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Selected Styles</h2>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-gray-500">Preset Style:</span>
                  <p className="font-medium text-gray-900">{selectedStyle}</p>
                  <p className="text-xs text-gray-500">{STYLE_PRESETS.find(s => s.id === selectedStyle)?.description}</p>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <div
                    className="w-6 h-6 rounded-md border border-gray-300"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <div
                    className="w-6 h-6 rounded-md border border-gray-300"
                    style={{ backgroundColor: secondaryColor }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Generated Variations Section */}
        {generatedVariations.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Generated Variations</h2>
            <p className="text-sm text-gray-500 mb-6">View all generated illustrations below</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {generatedVariations.map((url, index) => (
                <div key={index} className="group">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
                    <img
                      src={url}
                      alt={`Variation ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Variation {index + 1}</span>
                    <button
                      onClick={() => handleDownload(url, index)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
