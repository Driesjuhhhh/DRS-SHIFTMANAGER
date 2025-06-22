import React, { useState } from 'react'
import { Outlet, Link, useLocation, Navigate, Route } from 'react-router-dom'
import { LogOut, Calendar, Users, BarChart3, Home, ChevronsLeft, ChevronsRight } from 'lucide-react'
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
  const { t, lang } = useI18n()
  const { theme } = useTheme()

  const getNavigation = () => {
    const baseNav = [
      { name: t('dashboard'), href: '/dashboard', icon: Home }
    ]

    if (user?.role === 'admin' || user?.role === 'board') {
      return [
        ...baseNav,
        { name: t('myShifts'), href: '/my-shifts', icon: Calendar },
        { name: t('userManagement'), href: '/users', icon: Users },
        { name: t('shiftManagement.title'), href: '/shifts', icon: Calendar },
        { name: t('statistics.title'), href: '/stats', icon: BarChart3 },
      ]
    } else {
      return [
        ...baseNav,
        { name: t('myShifts'), href: '/my-shifts', icon: Calendar },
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

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Sidebar */}
      <div className={`fixed z-30 inset-y-0 left-0 flex flex-col transition-all duration-200
        ${sidebarOpen ? 'w-64' : 'w-16'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700`}>
        {/* Header */}
        <div className="flex flex-col h-16 border-b border-gray-200 dark:border-gray-700 justify-center">
          <div className="flex items-center px-2 h-full">
            <Calendar className="h-8 w-8 text-blue-600 dark:text-blue-400" />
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
        {/* Expand/collapse button onderaan sidebar, altijd zichtbaar */}
        <div className="flex-shrink-0 flex flex-col items-center pb-2 mt-auto">
          <button
            className={`
              flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700
              bg-white dark:bg-gray-800 shadow
              text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors mb-2
            `}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Sidebar inklappen' : 'Sidebar uitklappen'}
          >
            {sidebarOpen ? <ChevronsLeft className="h-5 w-5" /> : <ChevronsRight className="h-5 w-5" />}
          </button>
        </div>
        {/* Sidebar footer: alleen tonen als sidebar open is */}
        {sidebarOpen && <Footer />}
      </div>
      {/* Main content */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-200 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <main className="flex-1 max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 w-full">
          <Outlet />
        </main>
        {/* Altijd footer onderaan pagina */}
        <Footer />
      </div>
    </div>
  )
}