import React from 'react'
import {
  PlayIcon,
  PauseIcon,
  ForwardIcon,
  BackwardIcon,
  ArrowPathIcon,
  ArrowsRightLeftIcon
} from '@heroicons/react/24/solid'
import { usePlayerStore } from '../../stores/playerStore'
import { cn } from '../../utils/cn'

function PlayerControls() {
  const {
    isPlaying,
    shuffle,
    repeat,
    togglePlay,
    nextTrack,
    previousTrack,
    toggleShuffle,
    toggleRepeat
  } = usePlayerStore()

  return (
    <div className="flex items-center space-x-4">
      {/* Shuffle */}
      <button
        onClick={toggleShuffle}
        className={cn(
          "p-2 rounded-full transition-colors",
          shuffle
            ? "text-spotify-green hover:text-green-400"
            : "text-spotify-lightgray hover:text-white"
        )}
        title={shuffle ? "Disable shuffle" : "Enable shuffle"}
      >
        <ArrowsRightLeftIcon className="w-4 h-4" />
      </button>

      {/* Previous */}
      <button
        onClick={previousTrack}
        className="text-spotify-lightgray hover:text-white transition-colors p-2"
        title="Previous"
      >
        <BackwardIcon className="w-5 h-5" />
      </button>

      {/* Play/Pause */}
      <button
        onClick={togglePlay}
        className="bg-white text-black rounded-full p-2 hover:scale-105 transition-transform"
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? (
          <PauseIcon className="w-6 h-6" />
        ) : (
          <PlayIcon className="w-6 h-6 ml-0.5" />
        )}
      </button>

      {/* Next */}
      <button
        onClick={nextTrack}
        className="text-spotify-lightgray hover:text-white transition-colors p-2"
        title="Next"
      >
        <ForwardIcon className="w-5 h-5" />
      </button>

      {/* Repeat */}
      <button
        onClick={toggleRepeat}
        className={cn(
          "p-2 rounded-full transition-colors relative",
          repeat !== 'none'
            ? "text-spotify-green hover:text-green-400"
            : "text-spotify-lightgray hover:text-white"
        )}
        title={`Repeat: ${repeat}`}
      >
        <ArrowPathIcon className="w-4 h-4" />
        {repeat === 'track' && (
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-spotify-green rounded-full" />
        )}
      </button>
    </div>
  )
}

export default PlayerControls