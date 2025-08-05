import React, { useState } from 'react'
import { PencilIcon, UserIcon } from '@heroicons/react/24/outline'
import { useAuthStore } from '../stores/authStore'
import { useLibraryStore } from '../stores/libraryStore'
import Button from '../components/UI/Button'
import Input from '../components/UI/Input'
import { formatRelativeTime } from '../utils/formatTime'

function Profile() {
  const { user, updateUser } = useAuthStore()
  const { playlists, likedSongs, followedArtists } = useLibraryStore()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || ''
  })

  const handleSave = () => {
    if (user) {
      updateUser({
        displayName: formData.displayName,
        email: formData.email
      })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      displayName: user?.displayName || '',
      email: user?.email || ''
    })
    setIsEditing(false)
  }

  const stats = [
    {
      label: 'Playlists',
      value: playlists.length,
      color: 'text-spotify-green'
    },
    {
      label: 'Liked Songs',
      value: likedSongs.length,
      color: 'text-purple-400'
    },
    {
      label: 'Following',
      value: followedArtists.length,
      color: 'text-blue-400'
    }
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-spotify-green/20 to-spotify-dark rounded-lg p-8 mb-8">
        <div className="flex items-center space-x-6">
          {/* Avatar */}
          <div className="w-32 h-32 bg-spotify-gray rounded-full flex items-center justify-center">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.displayName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <UserIcon className="w-16 h-16 text-spotify-lightgray" />
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <p className="text-sm text-spotify-lightgray mb-2">Profile</p>
            
            {isEditing ? (
              <div className="space-y-4">
                <Input
                  value={formData.displayName}
                  onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                  placeholder="Display name"
                  className="text-2xl font-bold"
                />
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Email"
                />
                <div className="flex space-x-3">
                  <Button onClick={handleSave} size="sm">
                    Save
                  </Button>
                  <Button onClick={handleCancel} variant="secondary" size="sm">
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-4xl font-bold text-white mb-2">
                  {user?.displayName || 'User'}
                </h1>
                <p className="text-spotify-lightgray mb-4">{user?.email}</p>
                <p className="text-sm text-spotify-lightgray mb-4">
                  Member since {user?.createdAt ? formatRelativeTime(user.createdAt) : 'Unknown'}
                </p>
                <Button
                  onClick={() => setIsEditing(true)}
                  variant="secondary"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>Edit Profile</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-spotify-dark p-6 rounded-lg border border-spotify-gray">
            <div className={`text-3xl font-bold ${stat.color} mb-2`}>
              {stat.value}
            </div>
            <div className="text-spotify-lightgray">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <section className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">Recent Playlists</h2>
        {playlists.length === 0 ? (
          <div className="bg-spotify-dark p-8 rounded-lg border border-spotify-gray text-center">
            <p className="text-spotify-lightgray">No playlists created yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.slice(0, 6).map((playlist) => (
              <div
                key={playlist.id}
                className="bg-spotify-dark p-4 rounded-lg border border-spotify-gray hover:bg-spotify-gray/50 transition-colors"
              >
                <img
                  src={playlist.imageUrl}
                  alt={playlist.name}
                  className="w-full aspect-square object-cover rounded-lg mb-3"
                />
                <h3 className="text-white font-semibold truncate mb-1">
                  {playlist.name}
                </h3>
                <p className="text-spotify-lightgray text-sm truncate">
                  {playlist.tracks.length} songs
                </p>
                <p className="text-spotify-lightgray text-xs">
                  Updated {formatRelativeTime(playlist.updatedAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Account Settings */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Account Settings</h2>
        <div className="bg-spotify-dark p-6 rounded-lg border border-spotify-gray space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-medium">Privacy</h3>
              <p className="text-spotify-lightgray text-sm">Manage your privacy settings</p>
            </div>
            <Button variant="secondary" size="sm">
              Manage
            </Button>
          </div>
          
          <div className="border-t border-spotify-gray pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-medium">Notifications</h3>
                <p className="text-spotify-lightgray text-sm">Control your notification preferences</p>
              </div>
              <Button variant="secondary" size="sm">
                Settings
              </Button>
            </div>
          </div>
          
          <div className="border-t border-spotify-gray pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-medium">Data Export</h3>
                <p className="text-spotify-lightgray text-sm">Download your data</p>
              </div>
              <Button variant="secondary" size="sm">
                Download
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Profile