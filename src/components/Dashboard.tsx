import React, { useEffect, useState } from 'react'
import { Calendar, Clock, Award, TrendingUp, Users, Plus } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { useI18n } from '../contexts/I18nContext'
import { ref, onValue } from 'firebase/database'
import { db } from '../lib/firebaseConfig'

export default function Dashboard() {
  const { user } = useAuth()
  const { t } = useI18n()

  const [users, setUsers] = useState<any[]>([])
  const [shifts, setShifts] = useState<any[]>([])

  useEffect(() => {
    const usersRef = ref(db, 'users')
    const unsubUsers = onValue(usersRef, (snap) => {
      const data = snap.val()
      setUsers(data ? Object.values(data) : [])
    })
    const shiftsRef = ref(db, 'shifts')
    const unsubShifts = onValue(shiftsRef, (snap) => {
      const data = snap.val()
      setShifts(data ? Object.values(data) : [])
    })
    return () => {
      unsubUsers()
      unsubShifts()
    }
  }, [])

  // Statistieken
  const totalVolunteers = users.filter(u => u.role === 'volunteer').length
  const activeShifts = shifts.filter(s => {
    const now = new Date()
    const shiftDate = new Date(s.date)
    const [startHour, startMin] = s.startTime.split(':').map(Number)
    const [endHour, endMin] = s.endTime.split(':').map(Number)
    const start = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour, startMin)
    const end = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), endHour, endMin)
    return now >= start && now <= end
  }).length
  const totalHours = shifts.reduce((sum, s) => sum + (parseInt(s.endTime) - parseInt(s.startTime)), 0)
  const averagePoints = users.length > 0 ? Math.round(users.reduce((sum, u) => sum + (u.points || 0), 0) / users.length * 10) / 10 : 0

  // Aankomende shiften (volgende 5)
  const upcomingShifts = shifts
    .filter(s => new Date(s.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5)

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
                      {totalVolunteers}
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
                      {activeShifts}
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
                      {totalHours}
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
                      {averagePoints}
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
              {upcomingShifts.map((shift) => (
                <div key={shift.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{shift.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {shift.date} • {shift.startTime} - {shift.endTime}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Vrijwilliger dashboard
  const myShifts = shifts.filter(s => s.assignedVolunteers?.includes(user?.id))
  const myUpcomingShifts = myShifts.filter(s => new Date(s.date) >= new Date()).slice(0, 5)
  const myPoints = user?.points || 0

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
                    {myPoints}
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
                    {myUpcomingShifts.length}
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
            {myUpcomingShifts.map((shift) => (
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