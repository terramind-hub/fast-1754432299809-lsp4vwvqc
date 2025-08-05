import { create } from 'zustand'
import { Track, PlayerState, RepeatMode } from '../types'
import toast from 'react-hot-toast'

interface PlayerStore extends PlayerState {
  setCurrentTrack: (track: Track) => void
  play: () => void
  pause: () => void
  togglePlay: () => void
  setVolume: (volume: number) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  nextTrack: () => void
  previousTrack: () => void
  toggleShuffle: () => void
  toggleRepeat: () => void
  setQueue: (tracks: Track[], startIndex?: number) => void
  addToQueue: (track: Track) => void
  removeFromQueue: (index: number) => void
  clearQueue: () => void
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  currentTrack: null,
  isPlaying: false,
  volume: 0.7,
  currentTime: 0,
  duration: 0,
  queue: [],
  currentIndex: 0,
  shuffle: false,
  repeat: 'none',

  setCurrentTrack: (track: Track) => {
    set({ currentTrack: track, currentTime: 0 })
  },

  play: () => {
    set({ isPlaying: true })
  },

  pause: () => {
    set({ isPlaying: false })
  },

  togglePlay: () => {
    const { isPlaying } = get()
    set({ isPlaying: !isPlaying })
  },

  setVolume: (volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume))
    set({ volume: clampedVolume })
  },

  setCurrentTime: (time: number) => {
    set({ currentTime: time })
  },

  setDuration: (duration: number) => {
    set({ duration })
  },

  nextTrack: () => {
    const { queue, currentIndex, shuffle, repeat } = get()
    
    if (queue.length === 0) return
    
    let nextIndex = currentIndex
    
    if (repeat === 'track') {
      // Stay on the same track
      return
    } else if (shuffle) {
      // Random next track (excluding current)
      const availableIndices = queue.map((_, i) => i).filter(i => i !== currentIndex)
      if (availableIndices.length > 0) {
        nextIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)]
      }
    } else {
      // Sequential next track
      nextIndex = currentIndex + 1
      if (nextIndex >= queue.length) {
        if (repeat === 'playlist') {
          nextIndex = 0
        } else {
          // End of queue
          set({ isPlaying: false })
          return
        }
      }
    }
    
    const nextTrack = queue[nextIndex]
    if (nextTrack) {
      set({ 
        currentTrack: nextTrack, 
        currentIndex: nextIndex,
        currentTime: 0 
      })
    }
  },

  previousTrack: () => {
    const { queue, currentIndex, currentTime } = get()
    
    if (queue.length === 0) return
    
    // If more than 3 seconds into the song, restart current track
    if (currentTime > 3) {
      set({ currentTime: 0 })
      return
    }
    
    let prevIndex = currentIndex - 1
    if (prevIndex < 0) {
      prevIndex = queue.length - 1
    }
    
    const prevTrack = queue[prevIndex]
    if (prevTrack) {
      set({ 
        currentTrack: prevTrack, 
        currentIndex: prevIndex,
        currentTime: 0 
      })
    }
  },

  toggleShuffle: () => {
    const { shuffle } = get()
    set({ shuffle: !shuffle })
    toast.success(`Shuffle ${!shuffle ? 'on' : 'off'}`)
  },

  toggleRepeat: () => {
    const { repeat } = get()
    const modes: RepeatMode[] = ['none', 'playlist', 'track']
    const currentModeIndex = modes.indexOf(repeat)
    const nextMode = modes[(currentModeIndex + 1) % modes.length]
    
    set({ repeat: nextMode })
    
    const modeLabels = {
      none: 'Repeat off',
      playlist: 'Repeat playlist',
      track: 'Repeat track'
    }
    
    toast.success(modeLabels[nextMode])
  },

  setQueue: (tracks: Track[], startIndex = 0) => {
    const track = tracks[startIndex]
    set({ 
      queue: tracks, 
      currentIndex: startIndex,
      currentTrack: track || null,
      currentTime: 0
    })
  },

  addToQueue: (track: Track) => {
    const { queue } = get()
    set({ queue: [...queue, track] })
    toast.success('Added to queue')
  },

  removeFromQueue: (index: number) => {
    const { queue, currentIndex } = get()
    const newQueue = queue.filter((_, i) => i !== index)
    
    let newCurrentIndex = currentIndex
    if (index < currentIndex) {
      newCurrentIndex = currentIndex - 1
    } else if (index === currentIndex) {
      // If removing current track, play next one
      if (newQueue.length > 0) {
        const nextTrack = newQueue[Math.min(currentIndex, newQueue.length - 1)]
        set({ 
          queue: newQueue, 
          currentIndex: Math.min(currentIndex, newQueue.length - 1),
          currentTrack: nextTrack,
          currentTime: 0
        })
        return
      } else {
        // Queue is empty
        set({ 
          queue: [], 
          currentIndex: 0,
          currentTrack: null,
          isPlaying: false,
          currentTime: 0
        })
        return
      }
    }
    
    set({ queue: newQueue, currentIndex: newCurrentIndex })
  },

  clearQueue: () => {
    set({ 
      queue: [], 
      currentIndex: 0,
      currentTrack: null,
      isPlaying: false,
      currentTime: 0
    })
    toast.success('Queue cleared')
  },
}))