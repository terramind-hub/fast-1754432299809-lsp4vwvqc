export interface User {
  id: string
  email: string
  username: string
  displayName: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

export interface Track {
  id: string
  title: string
  artist: string
  artistId: string
  album: string
  albumId: string
  duration: number
  imageUrl: string
  audioUrl: string
  genre: string
  releaseDate: string
  popularity: number
  isLiked?: boolean
}

export interface Album {
  id: string
  title: string
  artist: string
  artistId: string
  imageUrl: string
  releaseDate: string
  genre: string
  tracks: Track[]
  totalDuration: number
}

export interface Artist {
  id: string
  name: string
  imageUrl: string
  bio: string
  genres: string[]
  followers: number
  albums: Album[]
  topTracks: Track[]
  isFollowing?: boolean
}

export interface Playlist {
  id: string
  name: string
  description: string
  imageUrl: string
  ownerId: string
  ownerName: string
  tracks: Track[]
  isPublic: boolean
  createdAt: string
  updatedAt: string
  totalDuration: number
  isLiked?: boolean
}

export interface PlayerState {
  currentTrack: Track | null
  isPlaying: boolean
  volume: number
  currentTime: number
  duration: number
  queue: Track[]
  currentIndex: number
  shuffle: boolean
  repeat: 'none' | 'track' | 'playlist'
}

export interface SearchResults {
  tracks: Track[]
  albums: Album[]
  artists: Artist[]
  playlists: Playlist[]
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LibraryState {
  playlists: Playlist[]
  likedSongs: Track[]
  followedArtists: Artist[]
  recentlyPlayed: Track[]
  isLoading: boolean
  error: string | null
}

export interface CreatePlaylistData {
  name: string
  description?: string
  isPublic: boolean
}

export interface UpdatePlaylistData {
  name?: string
  description?: string
  isPublic?: boolean
  imageUrl?: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  username: string
  password: string
  displayName: string
}

export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type RepeatMode = 'none' | 'track' | 'playlist'
export type ViewMode = 'list' | 'grid'
export type SortOption = 'recent' | 'name' | 'artist' | 'album' | 'duration'