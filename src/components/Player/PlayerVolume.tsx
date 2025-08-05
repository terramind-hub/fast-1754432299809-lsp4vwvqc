import React, { useState } from 'react'
import {
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline'
import { usePlayerStore } from '../../stores/playerStore'

function PlayerVolume() {
  const { volume, setVolume } = usePlayerStore()
  const [previousVolume, setPreviousVolume] = useState(volume)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)

  const isMuted = volume === 0

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (newVolume > 0) {
      setPreviousVolume(newVolume)
    }
  }

  const toggleMute = () => {
    if (isMuted) {
      setVolume(previousVolume > 0 ? previousVolume : 0.5)
    } else {
      setPreviousVolume(volume)
      setVolume(0)
    }
  }

  return (
    <div className="flex items-center space-x-2">
      {/* Volume icon */}
      <button
        onClick={toggleMute}
        className="text-spotify-lightgray hover:text-white transition-colors p-2"
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <SpeakerXMarkIcon className="w-5 h-5" />
        ) : (
          <SpeakerWaveIcon className="w-5 h-5" />
        )}
      </button>

      {/* Volume slider */}
      <div 
        className="relative"
        onMouseEnter={() => setShowVolumeSlider(true)}
        onMouseLeave={() => setShowVolumeSlider(false)}
      >
        <div className={`w-24 transition-opacity duration-200 ${
          showVolumeSlider ? 'opacity-100' : 'opacity-0 md:opacity-100'
        }`}>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className="w-full h-1 bg-spotify-gray rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #1DB954 0%, #1DB954 ${volume * 100}%, #535353 ${volume * 100}%, #535353 100%)`
            }}
          />
        </div>
      </div>

      {/* Volume percentage (hidden on mobile) */}
      <span className="hidden md:block text-xs text-spotify-lightgray min-w-[30px] text-center">
        {Math.round(volume * 100)}
      </span>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.2s;
        }
        
        .slider:hover::-webkit-slider-thumb {
          opacity: 1;
        }
        
        .slider::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: none;
          opacity: 0;
          transition: opacity 0.2s;
        }
        
        .slider:hover::-moz-range-thumb {
          opacity: 1;
        }
      `}</style>
    </div>
  )
}

export default PlayerVolume