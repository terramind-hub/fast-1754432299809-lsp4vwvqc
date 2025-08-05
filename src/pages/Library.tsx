import React, { useEffect, useState } from 'react'
import { PlusIcon, PlayIcon } from '@heroicons/react/24/outline'
import { useLibraryStore } from '../stores/libraryStore'
import { usePlayerStore } from '../stores/playerStore'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import CreatePlaylistModal from '../components/Modals/CreatePlaylistModal'
import { formatRelativeTime } from '../utils/formatTime'

function Library() {
  const {
    playlists,
    likedSongs,
    followedArtists,
    recentlyPlayed,
    isLoading,
    fetchPlaylists,
    fetchLikedSongs,
    fetchFollowedArtists,
    fetchRecentlyPlayed
  } = useLibraryStore()
  const { setQueue, setCurrentTrack, play } = usePlayerStore()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'playlists' | 'artists' | 'albums'>('playlists')

  useEffect(() => {
    fetchPlaylists()
    fetchLikedSongs()
    fetchFollowedArtists()
    fetchRecentlyPlayed()
  }, [])

  const handlePlayPlaylist = (playlist: any) => {
    if (playlist.tracks && playlist.tracks.length > 0) {
      setQueue(playlist.tracks, 0)
      setCurrentTrack(playlist.tracks[0])
      play()
    }
  }

  const handlePlayLikedSongs = () => {
    if (likedSongs.length > 0) {
      setQueue(likedSongs, 0)
      setCurrentTrack(likedSongs[0])
      play()
    }
  }

  const handlePlayArtist = (artist: any) => {
    if (artist.topTracks && artist.topTracks.length > 0) {
      setQueue(artist.topTracks, 0)
      setCurrentTrack(artist.topTracks[0])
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

  const tabs = [
    { id: 'playlists', label: 'Playlists' },
    { id: 'artists', label: 'Artists' },
    { id: 'albums', label: 'Albums' }
  ] as const

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Your Library</h1>
          <p className="text-spotify-lightgray">Your music collection</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 bg-spotify-green text-black px-4 py-2 rounded-full font-medium hover:bg-green-400 transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Create Playlist</span>
        </button>
      </div>

      {/* Quick Access */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Liked Songs */}
          <div
            className="flex items-center space-x-4 bg-gradient-to-br from-purple-700 to-blue-300 p-4 rounded-lg cursor-pointer hover:scale-105 transition-transform group"
            onClick={handlePlayLikedSongs}
          >
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-400 rounded-lg flex items-center justify-center">
              <span className="text-white text-2xl">♥</span>
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold">Liked Songs</h3>
              <p className="text-white/80 text-sm">{likedSongs.length} songs</p>
            </div>
            <button className="w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <PlayIcon className="w-6 h-6 text-black ml-0.5" />
            </button>
          </div>

          {/* Recently Played */}
          <div className="flex items-center space-x-4 bg-spotify-dark p-4 rounded-lg border border-spotify-gray">
            <div className="w-16 h-16 bg-spotify-gray rounded-lg flex items-center justify-center">
              <span className="text-white text-2xl">🕒</span>
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold">Recently Played</h3>
              <p className="text-spotify-lightgray text-sm">{recentlyPlayed.length} tracks</p>
            </div>
          </div>
        </div>
      </section>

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

      {/* Content */}
      <div>
        {activeTab === 'playlists' && (
          <div className="space-y-4">
            {playlists.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-white mb-2">No playlists yet</h3>
                <p className="text-spotify-lightgray mb-4">Create your first playlist to get started</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-spotify-green text-black px-6 py-3 rounded-full font-medium hover:bg-green-400 transition-colors"
                >
                  Create Playlist
                </button>
              </div>
            ) : (
              playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="flex items-center space-x-4 p-4 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer"
                  onClick={() => handlePlayPlaylist(playlist)}
                >
                  <img
                    src={playlist.imageUrl}
                    alt={playlist.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold truncate">{playlist.name}</h3>
                    <p className="text-spotify-lightgray text-sm truncate">
                      {playlist.description || `${playlist.tracks.length} songs`}
                    </p>
                    <p className="text-spotify-lightgray text-xs">
                      Updated {formatRelativeTime(playlist.updatedAt)}
                    </p>
                  </div>
                  <button className="w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <PlayIcon className="w-6 h-6 text-black ml-0.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'artists' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {followedArtists.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <h3 className="text-xl font-semibold text-white mb-2">No followed artists</h3>
                <p className="text-spotify-lightgray">Start following artists to see them here</p>
              </div>
            ) : (
              followedArtists.map((artist) => (
                <div
                  key={artist.id}
                  className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray/50 transition-colors group cursor-pointer text-center"
                  onClick={() => handlePlayArtist(artist)}
                >
                  <div className="relative mb-4">
                    <img
                      src={artist.imageUrl}
                      alt={artist.name}
                      className="w-full aspect-square object-cover rounded-full mx-auto"
                    />
                    <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200">
                      <PlayIcon className="w-6 h-6 text-black ml-0.5" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-white truncate mb-1">{artist.name}</h3>
                  <p className="text-sm text-spotify-lightgray">Artist</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'albums' && (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-white mb-2">Albums coming soon</h3>
            <p className="text-spotify-lightgray">Album management will be available in a future update</p>
          </div>
        )}
      </div>

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  )
}

export default Library