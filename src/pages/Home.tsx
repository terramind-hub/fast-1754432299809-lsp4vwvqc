import React, { useEffect, useState } from 'react'
import { PlayIcon } from '@heroicons/react/24/solid'
import { musicApi } from '../services/api'
import { usePlayerStore } from '../stores/playerStore'
import { Playlist, Album, Track } from '../types'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { formatTime } from '../utils/formatTime'

function Home() {
  const [featuredPlaylists, setFeaturedPlaylists] = useState<Playlist[]>([])
  const [newReleases, setNewReleases] = useState<Album[]>([])
  const [topTracks, setTopTracks] = useState<Track[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { setQueue, setCurrentTrack, play } = usePlayerStore()

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setIsLoading(true)
        const [playlistsRes, releasesRes, tracksRes] = await Promise.all([
          musicApi.getFeaturedPlaylists(),
          musicApi.getNewReleases(),
          musicApi.getTopTracks()
        ])
        
        setFeaturedPlaylists(playlistsRes.data)
        setNewReleases(releasesRes.data)
        setTopTracks(tracksRes.data.slice(0, 10))
      } catch (error) {
        console.error('Error fetching home data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchHomeData()
  }, [])

  const handlePlayTrack = (track: Track, tracks: Track[] = []) => {
    const queue = tracks.length > 0 ? tracks : [track]
    const index = queue.findIndex(t => t.id === track.id)
    setQueue(queue, index >= 0 ? index : 0)
    setCurrentTrack(track)
    play()
  }

  const handlePlayPlaylist = (playlist: Playlist) => {
    if (playlist.tracks.length > 0) {
      setQueue(playlist.tracks, 0)
      setCurrentTrack(playlist.tracks[0])
      play()
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
        </h1>
        <p className="text-spotify-lightgray">Discover your new favorite music</p>
      </div>

      {/* Featured Playlists */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Featured Playlists</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {featuredPlaylists.map((playlist) => (
            <div
              key={playlist.id}
              className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer"
              onClick={() => handlePlayPlaylist(playlist)}
            >
              <div className="relative mb-4">
                <img
                  src={playlist.imageUrl}
                  alt={playlist.name}
                  className="w-full aspect-square object-cover rounded-lg"
                />
                <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 hover:scale-105">
                  <PlayIcon className="w-6 h-6 text-black ml-0.5" />
                </button>
              </div>
              <h3 className="font-semibold text-white truncate mb-1">{playlist.name}</h3>
              <p className="text-sm text-spotify-lightgray truncate">{playlist.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* New Releases */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">New Releases</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {newReleases.map((album) => (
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
                <button 
                  className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 hover:scale-105"
                  onClick={() => handlePlayTrack(album.tracks[0], album.tracks)}
                >
                  <PlayIcon className="w-6 h-6 text-black ml-0.5" />
                </button>
              </div>
              <h3 className="font-semibold text-white truncate mb-1">{album.title}</h3>
              <p className="text-sm text-spotify-lightgray truncate">{album.artist}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Tracks */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Popular Right Now</h2>
        <div className="space-y-2">
          {topTracks.map((track, index) => (
            <div
              key={track.id}
              className="flex items-center space-x-4 p-3 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer"
              onClick={() => handlePlayTrack(track, topTracks)}
            >
              {/* Track number */}
              <div className="w-6 text-center">
                <span className="text-spotify-lightgray group-hover:hidden">{index + 1}</span>
                <PlayIcon className="w-4 h-4 text-white hidden group-hover:block mx-auto" />
              </div>

              {/* Album art */}
              <img
                src={track.imageUrl}
                alt={track.title}
                className="w-12 h-12 rounded object-cover"
              />

              {/* Track info */}
              <div className="flex-1 min-w-0">
                <div className="text-white font-medium truncate">{track.title}</div>
                <div className="text-spotify-lightgray text-sm truncate">{track.artist}</div>
              </div>

              {/* Duration */}
              <div className="text-spotify-lightgray text-sm">
                {formatTime(track.duration)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home