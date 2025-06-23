import React, { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { LogOut, Calendar, Users, BarChart3, Home, ChevronsLeft, ChevronsRight, CalendarDays, Menu } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import ThemeToggle from './ThemeToggle'
import { useTheme } from '../contexts/ThemeContext'
import { useI18n } from '../contexts/I18nContext'

// LanguageSwitcher als selector (NL/EN knoppen)
function LanguageSwitcher({ sidebarOpen }: { sidebarOpen: boolean }) {
  const { lang, setLang, t } = useI18n()
  return (
    <div className="flex items-center justify-center w-full mt-2">
      <button
        onClick={() => setLang('nl')}
        className={`px-2 py-1 rounded-l text-sm font-medium transition-colors duration-200
          ${lang === 'nl'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-blue-100 dark:hover:bg-blue-800'}
        `}
        aria-label={t('nederlands')}
        type="button"
      >
        NL
      </button>
      <button
        onClick={() => setLang('en')}
        className={`px-2 py-1 rounded-r text-sm font-medium transition-colors duration-200
          ${lang === 'en'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-blue-100 dark:hover:bg-blue-800'}
        `}
        aria-label={t('english')}
        type="button"
      >
        EN
      </button>
      {sidebarOpen && (
        <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 select-none">
          {lang === 'nl' ? t('nederlands') : t('english')}
        </span>
      )}
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640)
  const { t, lang } = useI18n()
  const { theme } = useTheme()

  // Detecteer schermgrootte live
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Sluit sidebar bij navigatie op mobiel
  useEffect(() => {
    if (isMobile) setSidebarOpen(false)
    // eslint-disable-next-line
  }, [location.pathname])

  const getNavigation = () => {
    const baseNav = [
      { name: t('dashboard'), href: '/dashboard', icon: Home }
    ]

    if (user?.role === 'admin' || user?.role === 'board') {
      return [
        ...baseNav,
        { name: t('myShifts'), href: '/my-shifts', icon: Calendar },
        { name: t('calendarLabel'), href: '/calendar', icon: CalendarDays },
        { name: t('userManagement'), href: '/users', icon: Users },
        { name: t('shiftManagement.title'), href: '/shifts', icon: Calendar },
        { name: t('statistics.title'), href: '/stats', icon: BarChart3 },
      ]
    } else {
      return [
        ...baseNav,
        { name: t('myShifts'), href: '/my-shifts', icon: Calendar },
        { name: t('calendarLabel'), href: '/calendar', icon: CalendarDays },
      ]
    }
  }

  const navigation = getNavigation()

  const getRoleText = () => {
    switch (user?.role) {
      case 'admin':
        return t('admin')
      case 'board':
        return t('board')
      default:
        return t('volunteer')
    }
  }

  // Footer component
  const Footer = () => (
    <footer className="w-full py-4 text-center text-xs text-gray-400 dark:text-gray-600 bg-transparent">
      &copy; {new Date().getFullYear()} DRS - ShiftManager &mdash; created by{' '}
      <a href="https://driesbielen.be" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-600 dark:hover:text-blue-400">
        driesbielen.be
      </a>
    </footer>
  )

  // Sidebar breedte bepalen
  const sidebarWidth = isMobile
    ? (sidebarOpen ? 'w-full' : 'w-0')
    : (sidebarOpen ? 'w-64' : 'w-16')

  // Hamburger button component: alleen tonen op mobiel, linksonder
  const HamburgerButton = isMobile ? (
    <button
      className={`
      fixed z-50
      bottom-4 left-4
      bg-white dark:bg-gray-800 rounded-full p-2 shadow border border-gray-200 dark:border-gray-700
    `}
      onClick={() => setSidebarOpen(!sidebarOpen)}
      aria-label="Open menu"
      type="button"
    >
      <Menu className="h-6 w-6 text-gray-700 dark:text-gray-200" />
    </button>
  ) : null

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Sidebar */}
      <div
        className={`
          fixed z-40 inset-y-0 left-0 flex flex-col transition-all duration-200
          ${sidebarWidth}
          bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
          ${isMobile && !sidebarOpen ? 'hidden' : ''}
        `}
        style={isMobile ? { width: sidebarOpen ? '100vw' : '0', minWidth: 0 } : {}}
      >
        {/* Header */}
        <div className="flex flex-col h-16 border-b border-gray-200 dark:border-gray-700 justify-center">
          <div className="flex items-center px-2 h-full">
            {/* Hamburger icon alleen in sidebar header op desktop */}
            {!isMobile && (
              <button
                className="mr-2 bg-white dark:bg-gray-800 rounded-full p-2 shadow border border-gray-200 dark:border-gray-700"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Open menu"
                type="button"
              >
                <Menu className="h-6 w-6 text-gray-700 dark:text-gray-200" />
              </button>
            )}
            {sidebarOpen && (
              <span className="ml-1 text-xl font-bold text-gray-900 dark:text-white">{t('appName')}</span>
            )}
          </div>
        </div>
        <nav className="flex-1 py-4 flex flex-col space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`
                  flex items-center gap-3 px-4 py-2 rounded-lg mx-2 my-1
                  ${isActive
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                  }
                  transition-colors duration-200
                `}
                title={item.name}
              >
                <Icon className="h-5 w-5" />
                {sidebarOpen && <span>{item.name}</span>}
              </Link>
            )
          })}
        </nav>
        {/* Gebruiker, uitloggen en darkmode GECENTREERD */}
        <div className="px-2 pb-2 w-full">
          <div className="flex flex-col items-center w-full">
            {sidebarOpen && (
              <div className="text-center mb-2">
                <p className="text-gray-900 dark:text-white font-medium">{user?.name}</p>
                <p className="text-gray-500 dark:text-gray-400 text-xs">{getRoleText()}</p>
              </div>
            )}
            <button
              onClick={logout}
              className={`mt-2 flex items-center border border-transparent text-sm leading-4 font-medium rounded-md text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200
                ${sidebarOpen ? 'px-3 py-2' : 'p-0'}
              `}
              style={sidebarOpen ? {} : { minHeight: 48 }}
            >
              <LogOut className={sidebarOpen ? "h-4 w-4 mr-2" : "h-7 w-7"} />
              {sidebarOpen && <span>{t('logout')}</span>}
            </button>
            {/* ThemeToggle altijd direct onder uitloggen */}
            <div className="mt-2 flex justify-center w-full items-center">
              <ThemeToggle
                className="border-0 shadow-none"
                showText={sidebarOpen}
                text={t(theme === 'dark' ? 'darkTheme' : 'lightTheme')}
              />
            </div>
            {/* Language Switcher */}
            <LanguageSwitcher sidebarOpen={sidebarOpen} />
          </div>
        </div>
        {/* Sidebar footer: alleen tonen als sidebar open is */}
        {sidebarOpen && <Footer />}
      </div>
      {/* Hamburger menu: mobiel linksonder, desktop rechtsboven */}
      {HamburgerButton}
      {/* Overlay bij open sidebar op mobiel */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      {/* Main content */}
      <div
        className={`
    flex-1 flex flex-col min-h-screen transition-all duration-200
    ${!isMobile ? (sidebarOpen ? 'ml-64' : 'ml-16') : ''}
  `}
      >
        <main className="flex-1 max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 w-full">
          <Outlet />
        </main>
        {/* Altijd footer onderaan pagina */}
        <Footer />
      </div>
    </div>
  )
}