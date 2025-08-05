import React from 'react'
import { HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { Track } from '../../types'
import { useLibraryStore } from '../../stores/libraryStore'

interface PlayerInfoProps {
  track: Track
}

function PlayerInfo({ track }: PlayerInfoProps) {
  const { likedSongs, likeTrack, unlikeTrack } = useLibraryStore()
  const isLiked = likedSongs.some(likedTrack => likedTrack.id === track.id)

  const handleToggleLike = async () => {
    try {
      if (isLiked) {
        await unlikeTrack(track.id)
      } else {
        await likeTrack(track.id)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  return (
    <div className="flex items-center space-x-3 min-w-0">
      {/* Album art */}
      <div className="flex-shrink-0">
        <img
          src={track.imageUrl}
          alt={track.title}
          className="w-14 h-14 rounded object-cover"
        />
      </div>

      {/* Track info */}
      <div className="min-w-0 flex-1">
        <div className="text-white font-medium truncate hover:underline cursor-pointer">
          {track.title}
        </div>
        <div className="text-spotify-lightgray text-sm truncate hover:underline cursor-pointer">
          {track.artist}
        </div>
      </div>

      {/* Like button */}
      <button
        onClick={handleToggleLike}
        className="flex-shrink-0 text-spotify-lightgray hover:text-white transition-colors p-2"
        title={isLiked ? "Remove from Liked Songs" : "Add to Liked Songs"}
      >
        {isLiked ? (
          <HeartIconSolid className="w-5 h-5 text-spotify-green" />
        ) : (
          <HeartIcon className="w-5 h-5" />
        )}
      </button>
    </div>
  )
}

export default PlayerInfo