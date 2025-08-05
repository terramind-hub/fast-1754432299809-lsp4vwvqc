import React, { useEffect } from 'react'
import { PlayIcon, PauseIcon, HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { useLibraryStore } from '../stores/libraryStore'
import { usePlayerStore } from '../stores/playerStore'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { formatTime, formatRelativeTime, calculateTotalDuration } from '../utils/formatTime'
import { Track } from '../types'

function LikedSongs() {
  const { likedSongs, isLoading, fetchLikedSongs, unlikeTrack } = useLibraryStore()
  const { currentTrack, isPlaying, setQueue, setCurrentTrack, play, pause } = usePlayerStore()

  useEffect(() => {
    fetchLikedSongs()
  }, [])

  const handlePlayLikedSongs = () => {
    if (likedSongs.length === 0) return
    
    setQueue(likedSongs, 0)
    setCurrentTrack(likedSongs[0])
    play()
  }

  const handlePlayTrack = (track: Track, index: number) => {
    setQueue(likedSongs, index)
    setCurrentTrack(track)
    play()
  }

  const handleTogglePlay = () => {
    const isCurrentPlaylist = currentTrack && likedSongs.some(track => track.id === currentTrack.id)
    
    if (isCurrentPlaylist && isPlaying) {
      pause()
    } else if (isCurrentPlaylist && !isPlaying) {
      play()
    } else {
      handlePlayLikedSongs()
    }
  }

  const handleUnlike = async (track: Track) => {
    try {
      await unlikeTrack(track.id)
    } catch (error) {
      console.error('Error unliking track:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  const isCurrentPlaylist = currentTrack && likedSongs.some(track => track.id === currentTrack.id)
  const totalDuration = calculateTotalDuration(likedSongs)

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-b from-purple-700 to-spotify-dark p-6 pb-8">
        <div className="flex items-end space-x-6">
          {/* Liked Songs Icon */}
          <div className="flex-shrink-0">
            <div className="w-60 h-60 bg-gradient-to-br from-purple-600 to-blue-400 rounded-lg shadow-2xl flex items-center justify-center">
              <HeartIconSolid className="w-24 h-24 text-white" />
            </div>
          </div>

          {/* Playlist Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white/80 mb-2">Playlist</p>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Liked Songs
            </h1>
            <div className="flex items-center space-x-2 text-sm text-white/80">
              <span className="font-medium">Your music</span>
              <span>•</span>
              <span>{likedSongs.length} songs</span>
              {totalDuration > 0 && (
                <>
                  <span>•</span>
                  <span>{formatTime(totalDuration)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-spotify-dark/50 backdrop-blur-sm p-6">
        <div className="flex items-center space-x-6">
          <button
            onClick={handleTogglePlay}
            className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform"
            disabled={likedSongs.length === 0}
          >
            {isCurrentPlaylist && isPlaying ? (
              <PauseIcon className="w-7 h-7 text-black" />
            ) : (
              <PlayIcon className="w-7 h-7 text-black ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Track List */}
      <div className="p-6">
        {likedSongs.length === 0 ? (
          <div className="text-center py-12">
            <HeartIcon className="w-16 h-16 text-spotify-gray mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Songs you like will appear here</h3>
            <p className="text-spotify-lightgray mb-4">
              Save songs by tapping the heart icon.
            </p>
            <button className="bg-spotify-green text-black px-6 py-3 rounded-full font-medium hover:bg-green-400 transition-colors">
              Find something to like
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm text-spotify-lightgray border-b border-spotify-gray/30">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-6">Title</div>
              <div className="col-span-3">Album</div>
              <div className="col-span-2 text-right">Duration</div>
            </div>

            {/* Tracks */}
            {likedSongs.map((track, index) => {
              const isCurrentTrack = currentTrack?.id === track.id
              
              return (
                <div
                  key={track.id}
                  className="grid grid-cols-12 gap-4 px-4 py-3 rounded-lg hover:bg-spotify-gray/30 transition-colors group cursor-pointer"
                  onClick={() => handlePlayTrack(track, index)}
                >
                  {/* Track Number / Play Icon */}
                  <div className="col-span-1 flex items-center justify-center">
                    {isCurrentTrack && isPlaying ? (
                      <div className="w-4 h-4 flex items-center justify-center">
                        <div className="flex space-x-0.5">
                          <div className="w-0.5 h-4 bg-spotify-green animate-pulse"></div>
                          <div className="w-0.5 h-4 bg-spotify-green animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-0.5 h-4 bg-spotify-green animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <span className={`text-sm group-hover:hidden ${
                          isCurrentTrack ? 'text-spotify-green' : 'text-spotify-lightgray'
                        }`}>
                          {index + 1}
                        </span>
                        <PlayIcon className="w-4 h-4 text-white hidden group-hover:block" />
                      </>
                    )}
                  </div>

                  {/* Track Info */}
                  <div className="col-span-6 flex items-center space-x-3 min-w-0">
                    <img
                      src={track.imageUrl}
                      alt={track.title}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <div className={`font-medium truncate ${
                        isCurrentTrack ? 'text-spotify-green' : 'text-white'
                      }`}>
                        {track.title}
                      </div>
                      <div className="text-sm text-spotify-lightgray truncate">
                        {track.artist}
                      </div>
                    </div>
                  </div>

                  {/* Album */}
                  <div className="col-span-3 flex items-center">
                    <span className="text-sm text-spotify-lightgray truncate">
                      {track.album}
                    </span>
                  </div>

                  {/* Duration and Actions */}
                  <div className="col-span-2 flex items-center justify-end space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleUnlike(track)
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                      title="Remove from Liked Songs"
                    >
                      <HeartIconSolid className="w-4 h-4 text-spotify-green hover:text-spotify-lightgray" />
                    </button>
                    <span className="text-sm text-spotify-lightgray">
                      {formatTime(track.duration)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default LikedSongs