import React, { useState, useEffect } from 'react'
import { MagnifyingGlassIcon, PlayIcon } from '@heroicons/react/24/outline'
import { musicApi } from '../services/api'
import { usePlayerStore } from '../stores/playerStore'
import { useDebounce } from '../hooks/useDebounce'
import { SearchResults, Track, Album, Artist, Playlist } from '../types'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { formatTime } from '../utils/formatTime'

function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResults | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'all' | 'tracks' | 'albums' | 'artists' | 'playlists'>('all')
  const debouncedQuery = useDebounce(query, 500)
  const { setQueue, setCurrentTrack, play } = usePlayerStore()

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedQuery.trim()) {
        setResults(null)
        return
      }

      setIsLoading(true)
      try {
        const response = await musicApi.search(debouncedQuery)
        setResults(response.data)
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setIsLoading(false)
      }
    }

    performSearch()
  }, [debouncedQuery])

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

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'tracks', label: 'Songs' },
    { id: 'albums', label: 'Albums' },
    { id: 'artists', label: 'Artists' },
    { id: 'playlists', label: 'Playlists' }
  ] as const

  const renderTracks = (tracks: Track[], showAll = false) => {
    const displayTracks = showAll ? tracks : tracks.slice(0, 5)
    
    return (
      <div className="space-y-2">
        {displayTracks.map((track) => (
          <div
            key={track.id}
            className="flex items-center space-x-4 p-3 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer"
            onClick={() => handlePlayTrack(track, tracks)}
          >
            <div className="relative">
              <img
                src={track.imageUrl}
                alt={track.title}
                className="w-12 h-12 rounded object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <PlayIcon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white font-medium truncate">{track.title}</div>
              <div className="text-spotify-lightgray text-sm truncate">{track.artist}</div>
            </div>
            <div className="text-spotify-lightgray text-sm">
              {formatTime(track.duration)}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const renderAlbums = (albums: Album[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {albums.map((album) => (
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
  )

  const renderArtists = (artists: Artist[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {artists.map((artist) => (
        <div
          key={artist.id}
          className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer text-center"
        >
          <div className="relative mb-4">
            <img
              src={artist.imageUrl}
              alt={artist.name}
              className="w-full aspect-square object-cover rounded-full mx-auto"
            />
            <button 
              className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 hover:scale-105"
              onClick={() => handlePlayTrack(artist.topTracks[0], artist.topTracks)}
            >
              <PlayIcon className="w-6 h-6 text-black ml-0.5" />
            </button>
          </div>
          <h3 className="font-semibold text-white truncate mb-1">{artist.name}</h3>
          <p className="text-sm text-spotify-lightgray">Artist</p>
        </div>
      ))}
    </div>
  )

  const renderPlaylists = (playlists: Playlist[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {playlists.map((playlist) => (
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
  )

  return (
    <div className="p-6">
      {/* Search Header */}
      <div className="mb-8">
        <div className="relative max-w-md">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-spotify-lightgray" />
          <input
            type="text"
            placeholder="What do you want to listen to?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-spotify-dark border border-spotify-gray rounded-full text-white placeholder-spotify-lightgray focus:outline-none focus:ring-2 focus:ring-spotify-green focus:border-transparent"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center h-32">
          <LoadingSpinner size="large" />
        </div>
      )}

      {/* Search Results */}
      {results && !isLoading && (
        <div>
          {/* Tabs */}
          <div className="flex space-x-6 mb-6 border-b border-spotify-gray">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2 px-1 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-white border-b-2 border-spotify-green'
                    : 'text-spotify-lightgray hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Results Content */}
          <div className="space-y-8">
            {activeTab === 'all' && (
              <>
                {results.tracks.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold text-white mb-4">Songs</h2>
                    {renderTracks(results.tracks)}
                  </section>
                )}
                
                {results.albums.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold text-white mb-4">Albums</h2>
                    {renderAlbums(results.albums.slice(0, 8))}
                  </section>
                )}
                
                {results.artists.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold text-white mb-4">Artists</h2>
                    {renderArtists(results.artists.slice(0, 8))}
                  </section>
                )}
                
                {results.playlists.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold text-white mb-4">Playlists</h2>
                    {renderPlaylists(results.playlists.slice(0, 8))}
                  </section>
                )}
              </>
            )}
            
            {activeTab === 'tracks' && renderTracks(results.tracks, true)}
            {activeTab === 'albums' && renderAlbums(results.albums)}
            {activeTab === 'artists' && renderArtists(results.artists)}
            {activeTab === 'playlists' && renderPlaylists(results.playlists)}
          </div>
        </div>
      )}

      {/* No Results */}
      {results && !isLoading && query && (
        Object.values(results).every(arr => arr.length === 0) && (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-white mb-2">No results found</h3>
            <p className="text-spotify-lightgray">Try searching for something else</p>
          </div>
        )
      )}

      {/* Empty State */}
      {!query && !results && (
        <div className="text-center py-12">
          <MagnifyingGlassIcon className="w-16 h-16 text-spotify-gray mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Search for music</h3>
          <p className="text-spotify-lightgray">Find your favorite songs, albums, artists, and playlists</p>
        </div>
      )}
    </div>
  )
}

export default Search