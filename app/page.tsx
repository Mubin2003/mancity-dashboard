'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  Swords,
  UserCog,
  Trophy,
  Dumbbell,
  Menu,
  X,
} from 'lucide-react'
import Dashboard from '@/components/mcfc/dashboard'
import Players from '@/components/mcfc/players'
import Matches from '@/components/mcfc/matches'
import Staff from '@/components/mcfc/staff'
import Trophies from '@/components/mcfc/trophies'
import Training from '@/components/mcfc/training'

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'players', label: 'Players', icon: Users },
  { id: 'matches', label: 'Matches', icon: Swords },
  { id: 'staff', label: 'Staff', icon: UserCog },
  { id: 'trophies', label: 'Trophies', icon: Trophy },
  { id: 'training', label: 'Training', icon: Dumbbell },
]

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  function renderContent() {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />
      case 'players': return <Players />
      case 'matches': return <Matches />
      case 'staff': return <Staff />
      case 'trophies': return <Trophies />
      case 'training': return <Training />
      default: return <Dashboard />
    }
  }

  function handleTabChange(tabId: string) {
    setActiveTab(tabId)
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="mcfc-gradient sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Title */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <h1 className="text-white font-bold text-lg leading-tight tracking-tight">
                  Manchester City FC
                </h1>
                <p className="text-white/60 text-[10px] uppercase tracking-widest leading-tight">
                  Club Management System
                </p>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2',
                    activeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  )}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#1C2C5B]/95 backdrop-blur-sm">
            <nav className="max-w-7xl mx-auto px-4 py-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-3 mb-1',
                    activeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  )}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Mobile Tab Bar (bottom on small screens) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around py-1 px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all duration-200 min-w-0',
                activeTab === tab.id
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              <tab.icon className="h-4 w-4 flex-shrink-0" />
              <span className="text-[10px] font-medium truncate">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-6">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <p className="text-xs text-muted-foreground text-center">
            Manchester City FC Club Management System &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  )
}
