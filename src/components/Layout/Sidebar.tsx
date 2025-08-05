import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { 
  HomeIcon, 
  MagnifyingGlassIcon, 
  BuildingLibraryIcon,
  PlusIcon,
  HeartIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { 
  HomeIcon as HomeIconSolid,
  MagnifyingGlassIcon as SearchIconSolid,
  BuildingLibraryIcon as LibraryIconSolid,
  HeartIcon as HeartIconSolid
} from '@heroicons/react/24/solid'
import { useLibraryStore } from '../../stores/libraryStore'
import { useAuthStore } from '../../stores/authStore'
import { cn } from '../../utils/cn'
import CreatePlaylistModal from '../Modals/CreatePlaylistModal'
import { useState, useEffect } from 'react'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { playlists, fetchPlaylists } = useLibraryStore()
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    fetchPlaylists()
  }, [])

  const navItems = [
    {
      name: 'Home',
      path: '/',
      icon: HomeIcon,
      activeIcon: HomeIconSolid
    },
    {
      name: 'Search',
      path: '/search',
      icon: MagnifyingGlassIcon,
      activeIcon: SearchIconSolid
    },
    {
      name: 'Your Library',
      path: '/library',
      icon: BuildingLibraryIcon,
      activeIcon: LibraryIconSolid
    }
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-0 h-full bg-black border-r border-spotify-gray z-50 transition-transform duration-300",
          isOpen ? "translate-x-0 w-64" : "-translate-x-full w-16",
          "md:translate-x-0 md:w-64" // Always visible on desktop
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center">
                <span className="text-black font-bold text-sm">S</span>
              </div>
              {isOpen && (
                <span className="text-white font-bold text-xl">Spotify</span>
              )}
            </div>
            
            {/* Mobile menu toggle */}
            <button
              onClick={onToggle}
              className="md:hidden text-spotify-lightgray hover:text-white"
            >
              {isOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-6">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.name}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center space-x-4 p-3 rounded-lg transition-colors",
                        isActive
                          ? "bg-spotify-gray text-white"
                          : "text-spotify-lightgray hover:text-white hover:bg-spotify-gray/50"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <item.activeIcon className="w-6 h-6" />
                        ) : (
                          <item.icon className="w-6 h-6" />
                        )}
                        {isOpen && (
                          <span className="font-medium">{item.name}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            {/* Divider */}
            <div className="my-6 border-t border-spotify-gray" />

            {/* Quick actions */}
            <div className="space-y-2">
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center space-x-4 p-3 w-full text-left text-spotify-lightgray hover:text-white hover:bg-spotify-gray/50 rounded-lg transition-colors"
              >
                <PlusIcon className="w-6 h-6" />
                {isOpen && <span>Create Playlist</span>}
              </button>
              
              <NavLink
                to="/liked"
                className={({ isActive }) =>
                  cn(
                    "flex items-center space-x-4 p-3 rounded-lg transition-colors",
                    isActive
                      ? "bg-spotify-gray text-white"
                      : "text-spotify-lightgray hover:text-white hover:bg-spotify-gray/50"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive ? (
                      <HeartIconSolid className="w-6 h-6 text-spotify-green" />
                    ) : (
                      <HeartIcon className="w-6 h-6" />
                    )}
                    {isOpen && <span>Liked Songs</span>}
                  </>
                )}
              </NavLink>
            </div>

            {/* Divider */}
            <div className="my-6 border-t border-spotify-gray" />

            {/* Playlists */}
            {isOpen && (
              <div className="space-y-2">
                <h3 className="text-spotify-lightgray text-sm font-medium px-3 mb-2">
                  Recently Created
                </h3>
                <div className="max-h-64 overflow-y-auto">
                  {playlists.slice(0, 10).map((playlist) => (
                    <NavLink
                      key={playlist.id}
                      to={`/playlist/${playlist.id}`}
                      className="block p-3 text-spotify-lightgray hover:text-white hover:bg-spotify-gray/50 rounded-lg transition-colors"
                    >
                      <div className="truncate">{playlist.name}</div>
                      <div className="text-xs text-spotify-gray truncate">
                        {playlist.ownerName}
                      </div>
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </nav>

          {/* User profile */}
          {isOpen && (
            <div className="p-6 border-t border-spotify-gray">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center">
                  <span className="text-black font-bold text-sm">
                    {user?.displayName?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium truncate">
                    {user?.displayName || 'User'}
                  </div>
                  <div className="text-spotify-lightgray text-sm truncate">
                    {user?.email}
                  </div>
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => navigate('/profile')}
                  className="w-full text-left text-spotify-lightgray hover:text-white text-sm"
                >
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left text-spotify-lightgray hover:text-white text-sm"
                >
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </>
  )
}

export default Sidebar