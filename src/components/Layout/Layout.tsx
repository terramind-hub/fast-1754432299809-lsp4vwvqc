import React, { useState } from 'react'
import Sidebar from './Sidebar'
import Player from '../Player/Player'
import { cn } from '../../utils/cn'

interface LayoutProps {
  children: React.ReactNode
}

function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="h-screen bg-black text-white overflow-hidden">
      {/* Main layout container */}
      <div className="flex h-full">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen} 
          onToggle={() => setSidebarOpen(!sidebarOpen)} 
        />
        
        {/* Main content area */}
        <main 
          className={cn(
            "flex-1 flex flex-col transition-all duration-300",
            sidebarOpen ? "ml-64" : "ml-16",
            "md:ml-64" // Always show full sidebar on desktop
          )}
        >
          {/* Content area with padding for player */}
          <div className="flex-1 overflow-y-auto pb-24">
            {children}
          </div>
        </main>
      </div>
      
      {/* Fixed player at bottom */}
      <Player />
    </div>
  )
}

export default Layout