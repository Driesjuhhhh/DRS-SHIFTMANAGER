import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

export default function ThemeToggle({
  className = '',
  showText = true,
  text,
  ...props
}: { className?: string; showText?: boolean; text?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className={`relative inline-flex items-center justify-center w-auto h-10 rounded-lg bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 ${className}`}
      aria-label={text || `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      style={{ border: 'none', boxShadow: 'none' }}
      {...props}
    >
      <div className="flex items-center space-x-2 px-2">
        <span className="relative w-5 h-5 flex items-center justify-center">
          <Sun 
            className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
              theme === 'light' 
                ? 'opacity-100 rotate-0 scale-100' 
                : 'opacity-0 rotate-90 scale-0'
            }`} 
          />
          <Moon 
            className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
              theme === 'dark' 
                ? 'opacity-100 rotate-0 scale-100' 
                : 'opacity-0 -rotate-90 scale-0'
            }`} 
          />
        </span>
        {showText && text && (
          <span className="text-sm font-medium select-none">
            {text}
          </span>
        )}
      </div>
    </button>
  )
}

