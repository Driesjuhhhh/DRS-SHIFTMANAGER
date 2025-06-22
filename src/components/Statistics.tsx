import React from 'react'
import { BarChart3, TrendingUp, Users, Award, Calendar, Clock } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'

export default function Statistics() {
  const { t } = useI18n()

  const monthlyData = [
    { month: 'Jan', volunteers: 18, hours: 142, points: 142 },
    { month: 'Feb', volunteers: 20, hours: 156, points: 156 },
    { month: 'Mar', volunteers: 22, hours: 178, points: 178 },
    { month: 'Apr', volunteers: 19, hours: 164, points: 164 },
    { month: 'May', volunteers: 24, hours: 192, points: 192 },
    { month: 'Jun', volunteers: 26, hours: 208, points: 208 }
  ]

  const topVolunteers = [
    { name: 'Sophie Meijer', points: 32, hours: 32, shiftsCompleted: 10 },
    { name: 'Emma de Vries', points: 24, hours: 24, shiftsCompleted: 8 },
    { name: 'Pieter Jansen', points: 18, hours: 18, shiftsCompleted: 6 },
    { name: 'Lisa van Dam', points: 12, hours: 12, shiftsCompleted: 4 },
    { name: 'Tom Bakker', points: 8, hours: 8, shiftsCompleted: 3 }
  ]

  const overallStats = {
    totalVolunteers: 24,
    totalHours: 456,
    totalShifts: 38,
    averagePointsPerVolunteer: 19,
    activeVolunteersThisMonth: 18,
    completionRate: 92
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('statistics.title')}</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {t('statistics.subtitle')}
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {t('statistics.totalVolunteers')}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {overallStats.totalVolunteers}
                    </div>
                    <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600 dark:text-green-400">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +12%
                    </div>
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
                <Clock className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {t('statistics.totalHours')}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {overallStats.totalHours}
                    </div>
                    <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600 dark:text-green-400">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +8%
                    </div>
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
                <Calendar className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {t('statistics.totalShifts')}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {overallStats.totalShifts}
                    </div>
                    <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600 dark:text-green-400">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +15%
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Monthly Trend Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('statistics.monthlyTrends')}</h3>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {monthlyData.map((data, index) => (
                  <div key={data.month} className="relative">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{data.month}</span>
                      <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                        <span className="flex items-center">
                          <Users className="h-3 w-3 mr-1 text-blue-600 dark:text-blue-400" />
                          {data.volunteers}
                        </span>
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                          {data.hours}h
                        </span>
                        <span className="flex items-center">
                          <Award className="h-3 w-3 mr-1 text-yellow-600 dark:text-yellow-400" />
                          {data.points}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(data.hours / 250) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Top Volunteers */}
        <div>
          <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('statistics.topVolunteers')}</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {topVolunteers.map((volunteer, index) => (
                  <div key={volunteer.name} className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        index === 0 ? 'bg-yellow-500' :
                        index === 1 ? 'bg-gray-400' :
                        index === 2 ? 'bg-amber-600' :
                        'bg-gray-300'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {volunteer.name}
                      </p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Award className="h-3 w-3 mr-1" />
                          {volunteer.points}
                        </span>
                        <span className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {volunteer.shiftsCompleted}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="mt-6 bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('statistics.thisMonth')}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t('statistics.activeVolunteers')}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{overallStats.activeVolunteersThisMonth}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t('statistics.avgPoints')}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{overallStats.averagePointsPerVolunteer}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{t('statistics.completionRate')}</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">{overallStats.completionRate}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}