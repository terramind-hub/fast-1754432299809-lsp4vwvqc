import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PlayIcon, UserPlusIcon, UserMinusIcon } from '@heroicons/react/24/outline'
import { musicApi } from '../services/api'
import { usePlayerStore } from '../stores/playerStore'
import { useLibraryStore } from '../stores/libraryStore'
import { Artist as ArtistType } from '../types'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { formatTime } from '../utils/formatTime'

function Artist() {
  const { id } = useParams<{ id: string }>()
  const [artist, setArtist] = useState<ArtistType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { setQueue, setCurrentTrack, play } = usePlayerStore()
  const { followedArtists, followArtist, unfollowArtist } = useLibraryStore()

  useEffect(() => {
    const fetchArtist = async () => {
      if (!id) return
      
      try {
        setIsLoading(true)
        const response = await musicApi.getArtist(id)
        setArtist(response.data)
      } catch (error) {
        console.error('Error fetching artist:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchArtist()
  }, [id])

  const handlePlayTopTracks = () => {
    if (!artist || artist.topTracks.length === 0) return
    
    setQueue(artist.topTracks, 0)
    setCurrentTrack(artist.topTracks[0])
    play()
  }

  const handlePlayTrack = (track: any, index: number) => {
    if (!artist) return
    
    setQueue(artist.topTracks, index)
    setCurrentTrack(track)
    play()
  }

  const handleToggleFollow = async () => {
    if (!artist) return
    
    const isFollowing = followedArtists.some(a => a.id === artist.id)
    
    try {
      if (isFollowing) {
        await unfollowArtist(artist.id)
      } else {
        await followArtist(artist.id)
      }
    } catch (error) {
      console.error('Error toggling follow:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (!artist) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-white mb-2">Artist not found</h2>
          <p className="text-spotify-lightgray">The artist you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  const isFollowing = followedArtists.some(a => a.id === artist.id)

  return (
    <div className="min-h-screen">
      {/* Artist Header */}
      <div className="bg-gradient-to-b from-blue-600/30 to-spotify-dark p-6 pb-8">
        <div className="flex items-end space-x-6">
          {/* Artist Image */}
          <div className="flex-shrink-0">
            <img
              src={artist.imageUrl}
              alt={artist.name}
              className="w-60 h-60 rounded-full shadow-2xl object-cover"
            />
          </div>

          {/* Artist Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white/80 mb-2">Artist</p>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 break-words">
              {artist.name}
            </h1>
            <div className="flex items-center space-x-2 text-sm text-white/80 mb-4">
              <span>{artist.followers.toLocaleString()} monthly listeners</span>
            </div>
            {artist.bio && (
              <p className="text-white/80 max-w-2xl">{artist.bio}</p>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-spotify-dark/50 backdrop-blur-sm p-6">
        <div className="flex items-center space-x-6">
          <button
            onClick={handlePlayTopTracks}
            className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform"
            disabled={artist.topTracks.length === 0}
          >
            <PlayIcon className="w-7 h-7 text-black ml-0.5" />
          </button>
          
          <button
            onClick={handleToggleFollow}
            className={`px-6 py-2 rounded-full border transition-colors ${
              isFollowing
                ? 'border-white text-white hover:border-spotify-lightgray hover:text-spotify-lightgray'
                : 'border-spotify-lightgray text-spotify-lightgray hover:border-white hover:text-white'
            }`}
          >
            <div className="flex items-center space-x-2">
              {isFollowing ? (
                <>
                  <UserMinusIcon className="w-4 h-4" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <UserPlusIcon className="w-4 h-4" />
                  <span>Follow</span>
                </>
              )}
            </div>
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Popular Tracks */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">Popular</h2>
          {artist.topTracks.length === 0 ? (
            <p className="text-spotify-lightgray">No tracks available</p>
          ) : (
            <div className="space-y-1">
              {artist.topTracks.slice(0, 5).map((track, index) => (
                <div
                  key={track.id}
                  className="flex items-center space-x-4 p-3 rounded-lg hover:bg-spotify-gray/30 transition-colors group cursor-pointer"
                  onClick={() => handlePlayTrack(track, index)}
                >
                  {/* Track Number */}
                  <div className="w-6 text-center">
                    <span className="text-spotify-lightgray group-hover:hidden">{index + 1}</span>
                    <PlayIcon className="w-4 h-4 text-white hidden group-hover:block mx-auto" />
                  </div>

                  {/* Album Art */}
                  <img
                    src={track.imageUrl}
                    alt={track.title}
                    className="w-12 h-12 rounded object-cover"
                  />

                  {/* Track Info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium truncate">{track.title}</div>
                    <div className="text-spotify-lightgray text-sm truncate">{track.album}</div>
                  </div>

                  {/* Duration */}
                  <div className="text-spotify-lightgray text-sm">
                    {formatTime(track.duration)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Albums */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">Albums</h2>
          {artist.albums.length === 0 ? (
            <p className="text-spotify-lightgray">No albums available</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {artist.albums.map((album) => (
                <div
                  key={album.id}
                  className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer"
                >
                  <div className="relative mb-4">
                    <img
                      src={album.imageUrl}
                      alt={album.title}
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                    <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 hover:scale-105">
                      <PlayIcon className="w-6 h-6 text-black ml-0.5" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-white truncate mb-1">{album.title}</h3>
                  <p className="text-sm text-spotify-lightgray truncate">
                    {new Date(album.releaseDate).getFullYear()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* About */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">About</h2>
          <div className="bg-spotify-dark p-6 rounded-lg">
            <div className="flex items-start space-x-6">
              <img
                src={artist.imageUrl}
                alt={artist.name}
                className="w-32 h-32 rounded-full object-cover"
              />
              <div>
                <h3 className="text-xl font-bold text-white mb-2">{artist.name}</h3>
                <p className="text-spotify-lightgray mb-4">
                  {artist.followers.toLocaleString()} monthly listeners
                </p>
                {artist.bio && (
                  <p className="text-white/80 leading-relaxed">{artist.bio}</p>
                )}
                {artist.genres.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-white font-medium mb-2">Genres</h4>
                    <div className="flex flex-wrap gap-2">
                      {artist.genres.map((genre) => (
                        <span
                          key={genre}
                          className="px-3 py-1 bg-spotify-gray rounded-full text-sm text-white"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Artist