import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PlayIcon, PauseIcon, HeartIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { musicApi } from '../services/api'
import { usePlayerStore } from '../stores/playerStore'
import { useLibraryStore } from '../stores/libraryStore'
import { Album as AlbumType, Track } from '../types'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { formatTime, calculateTotalDuration } from '../utils/formatTime'

function Album() {
  const { id } = useParams<{ id: string }>()
  const [album, setAlbum] = useState<AlbumType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { currentTrack, isPlaying, setQueue, setCurrentTrack, play, pause } = usePlayerStore()
  const { likedSongs, likeTrack, unlikeTrack } = useLibraryStore()

  useEffect(() => {
    const fetchAlbum = async () => {
      if (!id) return
      
      try {
        setIsLoading(true)
        const response = await musicApi.getAlbum(id)
        setAlbum(response.data)
      } catch (error) {
        console.error('Error fetching album:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAlbum()
  }, [id])

  const handlePlayAlbum = () => {
    if (!album || album.tracks.length === 0) return
    
    setQueue(album.tracks, 0)
    setCurrentTrack(album.tracks[0])
    play()
  }

  const handlePlayTrack = (track: Track, index: number) => {
    if (!album) return
    
    setQueue(album.tracks, index)
    setCurrentTrack(track)
    play()
  }

  const handleTogglePlay = () => {
    if (!album) return
    
    const isCurrentAlbum = currentTrack && album.tracks.some(track => track.id === currentTrack.id)
    
    if (isCurrentAlbum && isPlaying) {
      pause()
    } else if (isCurrentAlbum && !isPlaying) {
      play()
    } else {
      handlePlayAlbum()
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

  if (!album) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-white mb-2">Album not found</h2>
          <p className="text-spotify-lightgray">The album you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  const isCurrentAlbum = currentTrack && album.tracks.some(track => track.id === currentTrack.id)
  const totalDuration = calculateTotalDuration(album.tracks)
  const releaseYear = new Date(album.releaseDate).getFullYear()

  return (
    <div className="min-h-screen">
      {/* Album Header */}
      <div className="bg-gradient-to-b from-purple-600/30 to-spotify-dark p-6 pb-8">
        <div className="flex items-end space-x-6">
          {/* Album Cover */}
          <div className="flex-shrink-0">
            <img
              src={album.imageUrl}
              alt={album.title}
              className="w-60 h-60 rounded-lg shadow-2xl object-cover"
            />
          </div>

          {/* Album Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white/80 mb-2">Album</p>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 break-words">
              {album.title}
            </h1>
            <div className="flex items-center space-x-2 text-sm text-white/80">
              <span className="font-medium">{album.artist}</span>
              <span>•</span>
              <span>{releaseYear}</span>
              <span>•</span>
              <span>{album.tracks.length} songs</span>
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
            disabled={album.tracks.length === 0}
          >
            {isCurrentAlbum && isPlaying ? (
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
        {album.tracks.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-white mb-2">No tracks available</h3>
            <p className="text-spotify-lightgray">This album doesn't have any tracks yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm text-spotify-lightgray border-b border-spotify-gray/30">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-9">Title</div>
              <div className="col-span-2 text-right">Duration</div>
            </div>

            {/* Tracks */}
            {album.tracks.map((track, index) => {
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

                  {/* Track Title */}
                  <div className="col-span-9 flex items-center min-w-0">
                    <div className="min-w-0 flex-1">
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

      {/* Album Info */}
      <div className="p-6">
        <div className="bg-spotify-dark p-6 rounded-lg">
          <h3 className="text-xl font-bold text-white mb-4">About this album</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-white font-medium mb-2">Release Information</h4>
              <div className="space-y-1 text-sm text-spotify-lightgray">
                <p>Released: {new Date(album.releaseDate).toLocaleDateString()}</p>
                <p>Genre: {album.genre}</p>
                <p>Tracks: {album.tracks.length}</p>
                <p>Duration: {formatTime(totalDuration)}</p>
              </div>
            </div>
            <div>
              <h4 className="text-white font-medium mb-2">Artist</h4>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-spotify-gray rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">
                    {album.artist.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="text-white font-medium">{album.artist}</div>
                  <div className="text-sm text-spotify-lightgray">Artist</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Album