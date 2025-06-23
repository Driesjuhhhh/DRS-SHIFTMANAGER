import React, { useState } from 'react'
import { Calendar, AlertCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Navigate } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'
import { useI18n } from '../contexts/I18nContext'
import LanguageSwitcher from './LanguageSwitcher'


export default function Login() {
  const { t } = useI18n()
  const [uniqueCode, setUniqueCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user, login } = useAuth()

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await login(uniqueCode)
    
    if (!result.success) {
      setError(result.error || t('login.failed'))
    }
    
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-2 sm:px-4 transition-colors duration-200">
      <div className="absolute top-4 right-4 flex gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      
      <div className="max-w-xs sm:max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center">
            <div className="bg-blue-600 dark:bg-blue-500 p-3 rounded-full">
              <Calendar className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">{t('appName')}</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {t('login.prompt')}
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 py-8 px-6 shadow-xl rounded-xl border border-gray-100 dark:border-gray-700 transition-colors duration-200">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="unique-code" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('login.uniqueCode')}
              </label>
              <div className="mt-1">
                <input
                  id="unique-code"
                  name="unique-code"
                  type="text"
                  required
                  value={uniqueCode}
                  onChange={(e) => setUniqueCode(e.target.value.toUpperCase())}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                  placeholder={t('login.uniqueCodePlaceholder')}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center space-x-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {loading ? t('login.loading') : t('login.submit')}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">{t('demoCodes.title')}:</h3>
          <div className="space-y-1 text-xs text-blue-700 dark:text-blue-400">
            <p><strong>ADMIN001</strong> - {t('demoCodes.admin')}</p>
            <p><strong>BOARD001</strong> - {t('demoCodes.board')}</p>
            <p><strong>VOL001</strong> - {t('demoCodes.volunteer1')}</p>
            <p><strong>VOL002</strong> - {t('demoCodes.volunteer2')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}