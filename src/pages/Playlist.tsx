import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PlayIcon, PauseIcon, HeartIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { libraryApi } from '../services/api'
import { usePlayerStore } from '../stores/playerStore'
import { useLibraryStore } from '../stores/libraryStore'
import { Playlist as PlaylistType, Track } from '../types'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { formatTime, formatRelativeTime, calculateTotalDuration } from '../utils/formatTime'

function Playlist() {
  const { id } = useParams<{ id: string }>()
  const [playlist, setPlaylist] = useState<PlaylistType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { currentTrack, isPlaying, setQueue, setCurrentTrack, play, pause } = usePlayerStore()
  const { likedSongs, likeTrack, unlikeTrack } = useLibraryStore()

  useEffect(() => {
    const fetchPlaylist = async () => {
      if (!id) return
      
      try {
        setIsLoading(true)
        const response = await libraryApi.getPlaylist(id)
        setPlaylist(response.data)
      } catch (error) {
        console.error('Error fetching playlist:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchPlaylist()
  }, [id])

  const handlePlayPlaylist = () => {
    if (!playlist || playlist.tracks.length === 0) return
    
    setQueue(playlist.tracks, 0)
    setCurrentTrack(playlist.tracks[0])
    play()
  }

  const handlePlayTrack = (track: Track, index: number) => {
    if (!playlist) return
    
    setQueue(playlist.tracks, index)
    setCurrentTrack(track)
    play()
  }

  const handleTogglePlay = () => {
    if (!playlist) return
    
    const isCurrentPlaylist = currentTrack && playlist.tracks.some(track => track.id === currentTrack.id)
    
    if (isCurrentPlaylist && isPlaying) {
      pause()
    } else if (isCurrentPlaylist && !isPlaying) {
      play()
    } else {
      handlePlayPlaylist()
    }
  }

  const handleToggleLike = async (track: Track) => {
    const isLiked = likedSongs.some(likedTrack => likedTrack.id === track.id)
    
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (!playlist) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-white mb-2">Playlist not found</h2>
          <p className="text-spotify-lightgray">The playlist you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  const isCurrentPlaylist = currentTrack && playlist.tracks.some(track => track.id === currentTrack.id)
  const totalDuration = calculateTotalDuration(playlist.tracks)

  return (
    <div className="min-h-screen">
      {/* Playlist Header */}
      <div className="bg-gradient-to-b from-spotify-green/30 to-spotify-dark p-6 pb-8">
        <div className="flex items-end space-x-6">
          {/* Playlist Image */}
          <div className="flex-shrink-0">
            <img
              src={playlist.imageUrl}
              alt={playlist.name}
              className="w-60 h-60 rounded-lg shadow-2xl object-cover"
            />
          </div>

          {/* Playlist Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white/80 mb-2">Playlist</p>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 break-words">
              {playlist.name}
            </h1>
            {playlist.description && (
              <p className="text-white/80 mb-4">{playlist.description}</p>
            )}
            <div className="flex items-center space-x-2 text-sm text-white/80">
              <span className="font-medium">{playlist.ownerName}</span>
              <span>•</span>
              <span>{playlist.tracks.length} songs</span>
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
            disabled={playlist.tracks.length === 0}
          >
            {isCurrentPlaylist && isPlaying ? (
              <PauseIcon className="w-7 h-7 text-black" />
            ) : (
              <PlayIcon className="w-7 h-7 text-black ml-0.5" />
            )}
          </button>
          
          <button className="text-spotify-lightgray hover:text-white transition-colors">
            <EllipsisHorizontalIcon className="w-8 h-8" />
          </button>
        </div>
      </div>

      {/* Track List */}
      <div className="p-6">
        {playlist.tracks.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-white mb-2">This playlist is empty</h3>
            <p className="text-spotify-lightgray">Add some songs to get started</p>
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
            {playlist.tracks.map((track, index) => {
              const isCurrentTrack = currentTrack?.id === track.id
              const isLiked = likedSongs.some(likedTrack => likedTrack.id === track.id)
              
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
                        handleToggleLike(track)
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    >
                      {isLiked ? (
                        <HeartIconSolid className="w-4 h-4 text-spotify-green" />
                      ) : (
                        <HeartIcon className="w-4 h-4 text-spotify-lightgray hover:text-white" />
                      )}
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

export default Playlist