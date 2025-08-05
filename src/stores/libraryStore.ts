import { create } from 'zustand'
import { Playlist, Track, Artist, LibraryState, CreatePlaylistData, UpdatePlaylistData } from '../types'
import { libraryApi } from '../services/api'
import toast from 'react-hot-toast'

interface LibraryStore extends LibraryState {
  fetchPlaylists: () => Promise<void>
  fetchLikedSongs: () => Promise<void>
  fetchFollowedArtists: () => Promise<void>
  fetchRecentlyPlayed: () => Promise<void>
  createPlaylist: (data: CreatePlaylistData) => Promise<Playlist>
  updatePlaylist: (id: string, data: UpdatePlaylistData) => Promise<void>
  deletePlaylist: (id: string) => Promise<void>
  addTrackToPlaylist: (playlistId: string, trackId: string) => Promise<void>
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<void>
  likeTrack: (trackId: string) => Promise<void>
  unlikeTrack: (trackId: string) => Promise<void>
  followArtist: (artistId: string) => Promise<void>
  unfollowArtist: (artistId: string) => Promise<void>
  clearError: () => void
}

export const useLibraryStore = create<LibraryStore>((set, get) => ({
  playlists: [],
  likedSongs: [],
  followedArtists: [],
  recentlyPlayed: [],
  isLoading: false,
  error: null,

  fetchPlaylists: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await libraryApi.getPlaylists()
      set({ playlists: response.data, isLoading: false })
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch playlists'
      set({ error: errorMessage, isLoading: false })
    }
  },

  fetchLikedSongs: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await libraryApi.getLikedSongs()
      set({ likedSongs: response.data, isLoading: false })
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch liked songs'
      set({ error: errorMessage, isLoading: false })
    }
  },

  fetchFollowedArtists: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await libraryApi.getFollowedArtists()
      set({ followedArtists: response.data, isLoading: false })
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch followed artists'
      set({ error: errorMessage, isLoading: false })
    }
  },

  fetchRecentlyPlayed: async () => {
    try {
      const response = await libraryApi.getRecentlyPlayed()
      set({ recentlyPlayed: response.data })
    } catch (error: any) {
      console.error('Failed to fetch recently played:', error)
    }
  },

  createPlaylist: async (data: CreatePlaylistData) => {
    set({ isLoading: true, error: null })
    try {
      const response = await libraryApi.createPlaylist(data)
      const newPlaylist = response.data
      
      set(state => ({ 
        playlists: [...state.playlists, newPlaylist],
        isLoading: false 
      }))
      
      toast.success('Playlist created successfully')
      return newPlaylist
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to create playlist'
      set({ error: errorMessage, isLoading: false })
      toast.error(errorMessage)
      throw error
    }
  },

  updatePlaylist: async (id: string, data: UpdatePlaylistData) => {
    set({ isLoading: true, error: null })
    try {
      const response = await libraryApi.updatePlaylist(id, data)
      const updatedPlaylist = response.data
      
      set(state => ({
        playlists: state.playlists.map(p => 
          p.id === id ? updatedPlaylist : p
        ),
        isLoading: false
      }))
      
      toast.success('Playlist updated successfully')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update playlist'
      set({ error: errorMessage, isLoading: false })
      toast.error(errorMessage)
      throw error
    }
  },

  deletePlaylist: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      await libraryApi.deletePlaylist(id)
      
      set(state => ({
        playlists: state.playlists.filter(p => p.id !== id),
        isLoading: false
      }))
      
      toast.success('Playlist deleted successfully')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete playlist'
      set({ error: errorMessage, isLoading: false })
      toast.error(errorMessage)
      throw error
    }
  },

  addTrackToPlaylist: async (playlistId: string, trackId: string) => {
    try {
      await libraryApi.addTrackToPlaylist(playlistId, trackId)
      
      // Refresh playlists to get updated data
      await get().fetchPlaylists()
      
      toast.success('Track added to playlist')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to add track to playlist'
      toast.error(errorMessage)
      throw error
    }
  },

  removeTrackFromPlaylist: async (playlistId: string, trackId: string) => {
    try {
      await libraryApi.removeTrackFromPlaylist(playlistId, trackId)
      
      // Refresh playlists to get updated data
      await get().fetchPlaylists()
      
      toast.success('Track removed from playlist')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to remove track from playlist'
      toast.error(errorMessage)
      throw error
    }
  },

  likeTrack: async (trackId: string) => {
    try {
      await libraryApi.likeTrack(trackId)
      
      // Refresh liked songs
      await get().fetchLikedSongs()
      
      toast.success('Added to Liked Songs')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to like track'
      toast.error(errorMessage)
      throw error
    }
  },

  unlikeTrack: async (trackId: string) => {
    try {
      await libraryApi.unlikeTrack(trackId)
      
      // Remove from liked songs
      set(state => ({
        likedSongs: state.likedSongs.filter(track => track.id !== trackId)
      }))
      
      toast.success('Removed from Liked Songs')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to unlike track'
      toast.error(errorMessage)
      throw error
    }
  },

  followArtist: async (artistId: string) => {
    try {
      await libraryApi.followArtist(artistId)
      
      // Refresh followed artists
      await get().fetchFollowedArtists()
      
      toast.success('Following artist')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to follow artist'
      toast.error(errorMessage)
      throw error
    }
  },

  unfollowArtist: async (artistId: string) => {
    try {
      await libraryApi.unfollowArtist(artistId)
      
      // Remove from followed artists
      set(state => ({
        followedArtists: state.followedArtists.filter(artist => artist.id !== artistId)
      }))
      
      toast.success('Unfollowed artist')
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to unfollow artist'
      toast.error(errorMessage)
      throw error
    }
  },

  clearError: () => {
    set({ error: null })
  },
}))