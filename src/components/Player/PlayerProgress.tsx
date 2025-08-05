import React, { useState, useRef } from 'react'
import { usePlayerStore } from '../../stores/playerStore'
import { formatTime } from '../../utils/formatTime'

interface PlayerProgressProps {
  onSeek: (time: number) => void
}

function PlayerProgress({ onSeek }: PlayerProgressProps) {
  const { currentTime, duration } = usePlayerStore()
  const [isDragging, setIsDragging] = useState(false)
  const [dragTime, setDragTime] = useState(0)
  const progressRef = useRef<HTMLDivElement>(null)

  const displayTime = isDragging ? dragTime : currentTime
  const progress = duration > 0 ? (displayTime / duration) * 100 : 0

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    handleMouseMove(e)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!progressRef.current) return

    const rect = progressRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(1, x / rect.width))
    const time = percentage * duration

    if (isDragging) {
      setDragTime(time)
    }
  }

  const handleMouseUp = () => {
    if (isDragging) {
      onSeek(dragTime)
      setIsDragging(false)
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    if (!progressRef.current) return

    const rect = progressRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(1, x / rect.width))
    const time = percentage * duration

    onSeek(time)
  }

  return (
    <div className="flex items-center space-x-2 w-full max-w-md">
      {/* Current time */}
      <span className="text-xs text-spotify-lightgray min-w-[40px] text-right">
        {formatTime(displayTime)}
      </span>

      {/* Progress bar */}
      <div
        ref={progressRef}
        className="flex-1 h-1 bg-spotify-gray rounded-full cursor-pointer group relative"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
      >
        {/* Progress fill */}
        <div
          className="h-full bg-white rounded-full transition-colors group-hover:bg-spotify-green relative"
          style={{ width: `${progress}%` }}
        >
          {/* Drag handle */}
          <div
            className={`absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white rounded-full transition-opacity ${
              isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
            style={{ right: '-6px' }}
          />
        </div>
      </div>

      {/* Total duration */}
      <span className="text-xs text-spotify-lightgray min-w-[40px]">
        {formatTime(duration)}
      </span>
    </div>
  )
}

export default PlayerProgress