import React from 'react'
import { useI18n } from '../contexts/I18nContext'

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  return (
    <div className={`flex items-center ${className}`}>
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
    </div>
  )
}