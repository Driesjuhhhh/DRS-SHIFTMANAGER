import React from 'react'
import { Calendar, Clock, Award, TrendingUp, Users, Plus } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { useI18n } from '../contexts/I18nContext'

export default function Dashboard() {
  const { user } = useAuth()
  const { t } = useI18n()

  const mockData = {
    upcomingShifts: [
      {
        id: '1',
        title: 'Evenement Setup',
        date: '2024-12-20',
        startTime: '09:00',
        endTime: '17:00'
      },
      {
        id: '2', 
        title: 'Catering Hulp',
        date: '2024-12-22',
        startTime: '12:00',
        endTime: '18:00'
      }
    ],
    stats: {
      totalVolunteers: 24,
      activeShifts: 8,
      totalHours: 156,
      averagePoints: 18.5
    }
  }

  if (user?.role === 'board' || user?.role === 'admin') {
    return (
      <div className="px-2 sm:px-0">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('dashboard')}</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {t('welcomeBack')}, {user.name}
            </p>
          </div>
          <Link
            to="/shifts"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('createShift')}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      {t('totalVolunteers')}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {mockData.stats.totalVolunteers}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      {t('activeShifts')}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {mockData.stats.activeShifts}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      {t('totalHours')}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {mockData.stats.totalHours}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      {t('averagePoints')}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 dark:text-white">
                      {mockData.stats.averagePoints}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-2 py-4 sm:px-4 sm:py-5">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
              {t('upcomingShifts')}
            </h3>
            <div className="space-y-3">
              {mockData.upcomingShifts.map((shift) => (
                <div key={shift.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{shift.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {shift.date} • {shift.startTime} - {shift.endTime}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                    <Clock className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Volunteer dashboard
  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('dashboard')}</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {t('welcomeBack')}, {user?.name}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {t('myPoints')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {user?.points}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {t('upcomingShifts')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {mockData.upcomingShifts.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {t('hoursThisMonth')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {user?.points}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
            {t('myShifts')}
          </h3>
          <div className="space-y-3">
            {mockData.upcomingShifts.map((shift) => (
              <div key={shift.id} className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors duration-200">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">{shift.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {shift.date} • {shift.startTime} - {shift.endTime}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded text-xs font-medium text-blue-800 dark:text-blue-200">
                    {parseInt(shift.endTime.split(':')[0]) - parseInt(shift.startTime.split(':')[0])} {t('totalHours')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}