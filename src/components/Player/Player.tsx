import React from 'react'
import { usePlayerStore } from '../../stores/playerStore'
import { useAudio } from '../../hooks/useAudio'
import PlayerControls from './PlayerControls'
import PlayerInfo from './PlayerInfo'
import PlayerVolume from './PlayerVolume'
import PlayerProgress from './PlayerProgress'

function Player() {
  const { currentTrack } = usePlayerStore()
  const { seekTo } = useAudio()

  if (!currentTrack) {
    return null
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-spotify-dark border-t border-spotify-gray z-50">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Track info */}
        <div className="flex-1 min-w-0">
          <PlayerInfo track={currentTrack} />
        </div>

        {/* Player controls */}
        <div className="flex-1 max-w-2xl mx-8">
          <div className="flex flex-col items-center space-y-2">
            <PlayerControls />
            <PlayerProgress onSeek={seekTo} />
          </div>
        </div>

        {/* Volume and additional controls */}
        <div className="flex-1 flex justify-end">
          <PlayerVolume />
        </div>
      </div>
    </div>
  )
}

export default Player