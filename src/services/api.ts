import axios from 'axios'
import { 
  LoginCredentials, 
  RegisterCredentials, 
  CreatePlaylistData, 
  UpdatePlaylistData,
  SearchResults,
  ApiResponse,
  PaginatedResponse,
  User,
  Track,
  Album,
  Artist,
  Playlist
} from '../types'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  login: (credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> => {
    // Mock implementation - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockUser: User = {
          id: '1',
          email: credentials.email,
          username: credentials.email.split('@')[0],
          displayName: credentials.email.split('@')[0],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        resolve({
          data: {
            user: mockUser,
            token: 'mock-jwt-token'
          },
          message: 'Login successful',
          success: true
        })
      }, 1000)
    })
  },

  register: (credentials: RegisterCredentials): Promise<ApiResponse<{ user: User; token: string }>> => {
    // Mock implementation - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockUser: User = {
          id: '1',
          email: credentials.email,
          username: credentials.username,
          displayName: credentials.displayName,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        resolve({
          data: {
            user: mockUser,
            token: 'mock-jwt-token'
          },
          message: 'Registration successful',
          success: true
        })
      }, 1000)
    })
  },

  logout: () => api.post('/auth/logout'),
  refreshToken: () => api.post('/auth/refresh'),
}

// Music API
export const musicApi = {
  search: (query: string): Promise<ApiResponse<SearchResults>> => {
    // Mock implementation - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockResults: SearchResults = {
          tracks: generateMockTracks(10),
          albums: generateMockAlbums(5),
          artists: generateMockArtists(5),
          playlists: generateMockPlaylists(3)
        }
        resolve({
          data: mockResults,
          message: 'Search completed',
          success: true
        })
      }, 500)
    })
  },

  getFeaturedPlaylists: (): Promise<ApiResponse<Playlist[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockPlaylists(6),
          message: 'Featured playlists fetched',
          success: true
        })
      }, 500)
    })
  },

  getNewReleases: (): Promise<ApiResponse<Album[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockAlbums(8),
          message: 'New releases fetched',
          success: true
        })
      }, 500)
    })
  },

  getTopTracks: (): Promise<ApiResponse<Track[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockTracks(20),
          message: 'Top tracks fetched',
          success: true
        })
      }, 500)
    })
  },

  getTrack: (id: string): Promise<ApiResponse<Track>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockTracks(1)[0],
          message: 'Track fetched',
          success: true
        })
      }, 300)
    })
  },

  getAlbum: (id: string): Promise<ApiResponse<Album>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockAlbums(1)[0],
          message: 'Album fetched',
          success: true
        })
      }, 300)
    })
  },

  getArtist: (id: string): Promise<ApiResponse<Artist>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockArtists(1)[0],
          message: 'Artist fetched',
          success: true
        })
      }, 300)
    })
  },
}

// Library API
export const libraryApi = {
  getPlaylists: (): Promise<ApiResponse<Playlist[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockPlaylists(5),
          message: 'Playlists fetched',
          success: true
        })
      }, 500)
    })
  },

  getPlaylist: (id: string): Promise<ApiResponse<Playlist>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockPlaylists(1)[0],
          message: 'Playlist fetched',
          success: true
        })
      }, 300)
    })
  },

  createPlaylist: (data: CreatePlaylistData): Promise<ApiResponse<Playlist>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newPlaylist: Playlist = {
          id: Date.now().toString(),
          name: data.name,
          description: data.description || '',
          imageUrl: 'https://via.placeholder.com/300x300?text=Playlist',
          ownerId: '1',
          ownerName: 'You',
          tracks: [],
          isPublic: data.isPublic,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          totalDuration: 0
        }
        resolve({
          data: newPlaylist,
          message: 'Playlist created',
          success: true
        })
      }, 500)
    })
  },

  updatePlaylist: (id: string, data: UpdatePlaylistData): Promise<ApiResponse<Playlist>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const updatedPlaylist = generateMockPlaylists(1)[0]
        resolve({
          data: { ...updatedPlaylist, ...data },
          message: 'Playlist updated',
          success: true
        })
      }, 500)
    })
  },

  deletePlaylist: (id: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Playlist deleted',
          success: true
        })
      }, 500)
    })
  },

  addTrackToPlaylist: (playlistId: string, trackId: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Track added to playlist',
          success: true
        })
      }, 300)
    })
  },

  removeTrackFromPlaylist: (playlistId: string, trackId: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Track removed from playlist',
          success: true
        })
      }, 300)
    })
  },

  getLikedSongs: (): Promise<ApiResponse<Track[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockTracks(15),
          message: 'Liked songs fetched',
          success: true
        })
      }, 500)
    })
  },

  likeTrack: (trackId: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Track liked',
          success: true
        })
      }, 300)
    })
  },

  unlikeTrack: (trackId: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Track unliked',
          success: true
        })
      }, 300)
    })
  },

  getFollowedArtists: (): Promise<ApiResponse<Artist[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockArtists(10),
          message: 'Followed artists fetched',
          success: true
        })
      }, 500)
    })
  },

  followArtist: (artistId: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Artist followed',
          success: true
        })
      }, 300)
    })
  },

  unfollowArtist: (artistId: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: undefined,
          message: 'Artist unfollowed',
          success: true
        })
      }, 300)
    })
  },

  getRecentlyPlayed: (): Promise<ApiResponse<Track[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: generateMockTracks(10),
          message: 'Recently played fetched',
          success: true
        })
      }, 300)
    })
  },
}

// Mock data generators
function generateMockTracks(count: number): Track[] {
  const artists = ['The Weeknd', 'Billie Eilish', 'Drake', 'Taylor Swift', 'Ed Sheeran', 'Ariana Grande', 'Post Malone', 'Dua Lipa']
  const albums = ['After Hours', 'Happier Than Ever', 'Certified Lover Boy', 'Midnights', 'Divide', 'Positions', 'Hollywood\'s Bleeding', 'Future Nostalgia']
  const genres = ['Pop', 'Hip-Hop', 'R&B', 'Electronic', 'Rock', 'Indie']
  
  return Array.from({ length: count }, (_, i) => ({
    id: `track-${i + 1}`,
    title: `Song ${i + 1}`,
    artist: artists[Math.floor(Math.random() * artists.length)],
    artistId: `artist-${Math.floor(Math.random() * artists.length) + 1}`,
    album: albums[Math.floor(Math.random() * albums.length)],
    albumId: `album-${Math.floor(Math.random() * albums.length) + 1}`,
    duration: Math.floor(Math.random() * 240) + 120, // 2-6 minutes
    imageUrl: `https://picsum.photos/300/300?random=${i + 1}`,
    audioUrl: `https://www.soundjay.com/misc/sounds/bell-ringing-05.wav`, // Placeholder audio
    genre: genres[Math.floor(Math.random() * genres.length)],
    releaseDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    popularity: Math.floor(Math.random() * 100),
    isLiked: Math.random() > 0.7
  }))
}

function generateMockAlbums(count: number): Album[] {
  const artists = ['The Weeknd', 'Billie Eilish', 'Drake', 'Taylor Swift', 'Ed Sheeran']
  const genres = ['Pop', 'Hip-Hop', 'R&B', 'Electronic', 'Rock']
  
  return Array.from({ length: count }, (_, i) => ({
    id: `album-${i + 1}`,
    title: `Album ${i + 1}`,
    artist: artists[Math.floor(Math.random() * artists.length)],
    artistId: `artist-${Math.floor(Math.random() * artists.length) + 1}`,
    imageUrl: `https://picsum.photos/300/300?random=${i + 100}`,
    releaseDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    genre: genres[Math.floor(Math.random() * genres.length)],
    tracks: generateMockTracks(Math.floor(Math.random() * 15) + 8),
    totalDuration: 0
  }))
}

function generateMockArtists(count: number): Artist[] {
  const names = ['The Weeknd', 'Billie Eilish', 'Drake', 'Taylor Swift', 'Ed Sheeran', 'Ariana Grande', 'Post Malone', 'Dua Lipa']
  const genres = ['Pop', 'Hip-Hop', 'R&B', 'Electronic', 'Rock', 'Indie']
  
  return Array.from({ length: count }, (_, i) => ({
    id: `artist-${i + 1}`,
    name: names[i] || `Artist ${i + 1}`,
    imageUrl: `https://picsum.photos/400/400?random=${i + 200}`,
    bio: `This is the bio for ${names[i] || `Artist ${i + 1}`}. A talented musician with millions of followers worldwide.`,
    genres: [genres[Math.floor(Math.random() * genres.length)]],
    followers: Math.floor(Math.random() * 10000000) + 100000,
    albums: generateMockAlbums(Math.floor(Math.random() * 5) + 2),
    topTracks: generateMockTracks(10),
    isFollowing: Math.random() > 0.5
  }))
}

function generateMockPlaylists(count: number): Playlist[] {
  const names = ['Today\'s Top Hits', 'Chill Vibes', 'Workout Mix', 'Road Trip Songs', 'Study Music']
  
  return Array.from({ length: count }, (_, i) => ({
    id: `playlist-${i + 1}`,
    name: names[i] || `Playlist ${i + 1}`,
    description: `A great playlist for ${names[i]?.toLowerCase() || 'music lovers'}`,
    imageUrl: `https://picsum.photos/300/300?random=${i + 300}`,
    ownerId: '1',
    ownerName: 'Spotify',
    tracks: generateMockTracks(Math.floor(Math.random() * 30) + 10),
    isPublic: true,
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    totalDuration: 0,
    isLiked: Math.random() > 0.6
  }))
}

export default api