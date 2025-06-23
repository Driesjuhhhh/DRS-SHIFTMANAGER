import React from 'react'
import { Calendar, Clock, Award, CheckCircle, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { nl } from 'date-fns/locale'
import { useI18n } from '../contexts/I18nContext'
import { useNavigate } from 'react-router-dom' // <-- toevoegen

interface Shift {
  id: string
  title: string
  description: string
  date: string
  startTime: string
  endTime: string
  status: 'upcoming' | 'completed' | 'missed'
  pointsEarned?: number
}

export default function MyShifts() {
  const { t } = useI18n()
  const navigate = useNavigate() // <-- toevoegen

  const shifts: Shift[] = [
    {
      id: '1',
      title: 'Evenement Setup',
      description: 'Opbouw van het evenement in de grote zaal',
      date: '2024-12-20',
      startTime: '09:00',
      endTime: '17:00',
      status: 'upcoming'
    },
    {
      id: '2',
      title: 'Catering Hulp',
      description: 'Ondersteuning bij de catering tijdens het evenement',
      date: '2024-12-22',
      startTime: '12:00',
      endTime: '18:00',
      status: 'upcoming'
    },
    {
      id: '3',
      title: 'Schoonmaak Team',
      description: 'Naschoonmaak na het evenement',
      date: '2024-12-08',
      startTime: '18:00',
      endTime: '22:00',
      status: 'completed',
      pointsEarned: 4
    },
    {
      id: '4',
      title: 'Ontvangst Vrijwilligers',
      description: 'Welkom heten van nieuwe vrijwilligers',
      date: '2024-12-01',
      startTime: '14:00',
      endTime: '18:00',
      status: 'completed',
      pointsEarned: 4
    },
    {
      id: '5',
      title: 'Marketing Ondersteuning',
      description: 'Helpen met marketing materialen',
      date: '2024-11-25',
      startTime: '10:00',
      endTime: '16:00',
      status: 'completed',
      pointsEarned: 6
    }
  ]

  const upcomingShifts = shifts.filter(shift => shift.status === 'upcoming')
  const completedShifts = shifts.filter(shift => shift.status === 'completed')
  const totalPointsEarned = completedShifts.reduce((sum, shift) => sum + (shift.pointsEarned || 0), 0)

  const calculateHours = (startTime: string, endTime: string) => {
    const start = parseInt(startTime.split(':')[0])
    const end = parseInt(endTime.split(':')[0])
    return end - start
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'upcoming':
        return <AlertCircle className="h-5 w-5 text-blue-500" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return t('statusCompleted')
      case 'upcoming':
        return t('statusUpcoming')
      default:
        return t('statusMissed')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'upcoming':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="px-2 sm:px-0">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('myShifts')}</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {t('shiftsOverview')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <Calendar className="h-5 w-5 mr-2" />
          {t('openCalendar') || 'Bekijk kalender'}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-300 truncate">
                    {t('upcomingShifts')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {upcomingShifts.length}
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
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-300 truncate">
                    {t('completedShifts')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {completedShifts.length}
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
                <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-300 truncate">
                    {t('totalPoints')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {totalPointsEarned}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Shifts */}
      {upcomingShifts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{t('upcomingShifts')}</h2>
          <div className="space-y-4">
            {upcomingShifts.map((shift) => (
              <div key={shift.id} className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(shift.status)}
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">{shift.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(shift.status)}`}>
                        {getStatusText(shift.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{shift.description}</p>
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(shift.date), 'EEEE dd MMMM yyyy', { locale: nl })}
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Clock className="h-4 w-4 mr-2" />
                        {shift.startTime} - {shift.endTime}
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Award className="h-4 w-4 mr-2" />
                        {calculateHours(shift.startTime, shift.endTime)} {t('pointsToEarn')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Shifts */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{t('completedShifts')}</h2>
        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {t('shift')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {t('date')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {t('time')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {t('points')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {t('status')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {completedShifts.map((shift) => (
                  <tr key={shift.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {shift.title}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {shift.description}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {format(new Date(shift.date), 'dd MMM yyyy', { locale: nl })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {shift.startTime} - {shift.endTime}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Award className="h-4 w-4 text-yellow-500 mr-2" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {shift.pointsEarned}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(shift.status)}`}>
                        {getStatusText(shift.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}