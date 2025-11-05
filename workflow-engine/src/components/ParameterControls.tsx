import { useState } from 'react'
import { Sliders, Zap, Target, Wand2, Trophy } from 'lucide-react'

interface ParameterControlsProps {
  config: any
  onChange: (config: any) => void
}

const presetProfiles = {
  high_creativity: {
    name: 'High Creativity',
    icon: Wand2,
    description: 'Artistic, unique results',
    params: { temperature: 0.9, creativity: 0.8, consistency: 0.4, max_tokens: 500 }
  },
  precise_control: {
    name: 'Precise Control',
    icon: Target,
    description: 'Consistent, predictable output',
    params: { temperature: 0.3, creativity: 0.3, consistency: 0.9, max_tokens: 500 }
  },
  fast_mode: {
    name: 'Fast Mode',
    icon: Zap,
    description: 'Quick, lower quality',
    params: { temperature: 0.5, creativity: 0.5, consistency: 0.6, max_tokens: 200 }
  },
  pro_mode: {
    name: 'Pro Mode',
    icon: Trophy,
    description: 'Highest quality, longer processing',
    params: { temperature: 0.7, creativity: 0.7, consistency: 0.7, max_tokens: 1000 }
  }
}

export function ParameterControls({ config, onChange }: ParameterControlsProps) {
  const [creativity, setCreativity] = useState(config.creativity || 0.5)
  const [length, setLength] = useState(config.length || 0.5)
  const [style, setStyle] = useState(config.style || 0.5)
  const [consistency, setConsistency] = useState(config.consistency || 0.5)
  const [temperature, setTemperature] = useState(config.temperature || 0.7)
  const [maxTokens, setMaxTokens] = useState(config.max_tokens || 500)

  const handleSliderChange = (param: string, value: number) => {
    const updates: any = {}
    
    switch (param) {
      case 'creativity':
        setCreativity(value)
        updates.creativity = value
        updates.temperature = 0.3 + (value * 0.7) // Map to temperature range
        setTemperature(updates.temperature)
        break
      case 'length':
        setLength(value)
        updates.length = value
        updates.max_tokens = Math.round(100 + (value * 900))
        setMaxTokens(updates.max_tokens)
        break
      case 'style':
        setStyle(value)
        updates.style = value
        break
      case 'consistency':
        setConsistency(value)
        updates.consistency = value
        break
    }

    onChange({ ...config, ...updates })
  }

  const applyPreset = (preset: keyof typeof presetProfiles) => {
    const profile = presetProfiles[preset]
    const newConfig = { ...config, ...profile.params }
    
    setCreativity(profile.params.creativity || creativity)
    setConsistency(profile.params.consistency || consistency)
    setTemperature(profile.params.temperature || temperature)
    const newMaxTokens = profile.params.max_tokens || maxTokens
    setMaxTokens(newMaxTokens)
    setLength((newMaxTokens - 100) / 900)

    onChange(newConfig)
  }

  const getLabel = (value: number): string => {
    if (value < 0.33) return 'Low'
    if (value < 0.67) return 'Medium'
    return 'High'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-gray-300">
        <Sliders className="w-5 h-5" />
        <h3 className="font-semibold">AI Behavior Controls</h3>
      </div>

      {/* Preset Profiles */}
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(presetProfiles).map(([key, profile]) => {
          const Icon = profile.icon
          return (
            <button
              key={key}
              onClick={() => applyPreset(key as keyof typeof presetProfiles)}
              className="p-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-left transition group"
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-medium text-white">{profile.name}</span>
              </div>
              <p className="text-xs text-gray-400">{profile.description}</p>
            </button>
          )
        })}
      </div>

      {/* Individual Sliders */}
      <div className="space-y-4">
        {/* Creativity */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-gray-300">Creativity</label>
            <span className="text-sm text-purple-400">{getLabel(creativity)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={creativity}
            onChange={(e) => handleSliderChange('creativity', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-purple"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Conservative</span>
            <span>Balanced</span>
            <span>Innovative</span>
          </div>
        </div>

        {/* Length */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-gray-300">Length</label>
            <span className="text-sm text-purple-400">{getLabel(length)} ({maxTokens} tokens)</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={length}
            onChange={(e) => handleSliderChange('length', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-purple"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Short</span>
            <span>Medium</span>
            <span>Long</span>
          </div>
        </div>

        {/* Style */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-gray-300">Style</label>
            <span className="text-sm text-purple-400">{getLabel(style)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={style}
            onChange={(e) => handleSliderChange('style', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-purple"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Casual</span>
            <span>Professional</span>
            <span>Formal</span>
          </div>
        </div>

        {/* Consistency */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-gray-300">Consistency</label>
            <span className="text-sm text-purple-400">{getLabel(consistency)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={consistency}
            onChange={(e) => handleSliderChange('consistency', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-purple"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Variable</span>
            <span>Stable</span>
            <span>Fixed</span>
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      <details className="group">
        <summary className="cursor-pointer text-sm text-gray-400 hover:text-gray-300 list-none flex items-center gap-2">
          <span className="group-open:rotate-90 transition-transform">▶</span>
          Advanced Settings
        </summary>
        <div className="mt-4 space-y-3 pl-6">
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Temperature: {temperature.toFixed(2)}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={temperature}
              onChange={(e) => {
                const val = parseFloat(e.target.value)
                setTemperature(val)
                onChange({ ...config, temperature: val })
              }}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-purple"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Max Tokens
            </label>
            <input
              type="number"
              min="50"
              max="2000"
              value={maxTokens}
              onChange={(e) => {
                const val = parseInt(e.target.value)
                setMaxTokens(val)
                onChange({ ...config, max_tokens: val })
              }}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
            />
          </div>
        </div>
      </details>
    </div>
  )
}
