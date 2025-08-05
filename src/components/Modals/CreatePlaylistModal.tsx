import React, { useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useLibraryStore } from '../../stores/libraryStore'
import Button from '../UI/Button'
import Input from '../UI/Input'
import { cn } from '../../utils/cn'

interface CreatePlaylistModalProps {
  isOpen: boolean
  onClose: () => void
}

function CreatePlaylistModal({ isOpen, onClose }: CreatePlaylistModalProps) {
  const { createPlaylist, isLoading } = useLibraryStore()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: false
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) {
      newErrors.name = 'Playlist name is required'
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    
    try {
      await createPlaylist({
        name: formData.name.trim(),
        description: formData.description.trim(),
        isPublic: formData.isPublic
      })
      
      // Reset form and close modal
      setFormData({ name: '', description: '', isPublic: false })
      setErrors({})
      onClose()
    } catch (error) {
      console.error('Error creating playlist:', error)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-spotify-dark rounded-lg w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-spotify-gray">
          <h2 className="text-xl font-bold text-white">Create Playlist</h2>
          <button
            onClick={onClose}
            className="text-spotify-lightgray hover:text-white transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            error={errors.name}
            placeholder="My Playlist #1"
            maxLength={100}
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-white">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Add an optional description"
              maxLength={300}
              rows={3}
              className={cn(
                "block w-full px-3 py-3 bg-spotify-dark border border-spotify-gray rounded-lg text-white placeholder-spotify-lightgray focus:outline-none focus:ring-2 focus:ring-spotify-green focus:border-transparent transition-colors resize-none"
              )}
            />
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="isPublic"
              checked={formData.isPublic}
              onChange={(e) => handleInputChange('isPublic', e.target.checked)}
              className="w-4 h-4 text-spotify-green bg-spotify-dark border-spotify-gray rounded focus:ring-spotify-green focus:ring-2"
            />
            <label htmlFor="isPublic" className="text-sm text-white">
              Make playlist public
            </label>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="flex-1"
            >
              Create
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreatePlaylistModal