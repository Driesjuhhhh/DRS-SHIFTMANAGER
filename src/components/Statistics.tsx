import React, { useEffect, useState } from 'react'
import { BarChart3, TrendingUp, Users, Award, Calendar, Clock } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'
import { ref, onValue } from 'firebase/database'
import { db } from '../lib/firebaseConfig'

export default function Statistics() {
  const { t } = useI18n()
  const [users, setUsers] = useState<any[]>([])
  const [shifts, setShifts] = useState<any[]>([])

  useEffect(() => {
    const usersRef = ref(db, 'Users')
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

  // Dynamische berekeningen
  const totalVolunteers = users.length
  const totalShifts = shifts.length

  // Totaal aantal uren (alle shiften bij elkaar opgeteld)
  const totalHours = shifts.reduce((sum, shift) => {
    if (!shift.startTime || !shift.endTime) return sum
    const [sh, sm] = shift.startTime.split(':').map(Number)
    const [eh, em] = shift.endTime.split(':').map(Number)
    const diff = (eh * 60 + em) - (sh * 60 + sm)
    return sum + Math.max(0, diff / 60)
  }, 0)

  // Gemiddelde punten per vrijwilliger (stel: user.points bestaat)
  const averagePointsPerVolunteer = users.length
    ? Math.round(users.reduce((sum, u) => sum + (u.points || 0), 0) / users.length)
    : 0

  // Actieve vrijwilligers deze maand (vrijwilligers met een shift deze maand)
  const now = new Date()
  const thisMonth = now.getMonth() + 1
  const thisYear = now.getFullYear()
  const activeVolunteerIds = new Set(
    shifts
      .filter(shift => {
        const [year, month] = shift.date.split('-').map(Number)
        return year === thisYear && month === thisMonth && Array.isArray(shift.assignedVolunteers)
      })
      .flatMap(shift => shift.assignedVolunteers)
  )
  const activeVolunteersThisMonth = activeVolunteerIds.size

  // Completion rate: percentage shiften met minstens 1 presentVolunteers
  const completedShifts = shifts.filter(s => Array.isArray(s.presentVolunteers) && s.presentVolunteers.length > 0)
  const completionRate = totalShifts > 0 ? Math.round((completedShifts.length / totalShifts) * 100) : 0

  // Top vrijwilligers op basis van punten
  const topVolunteers = [...users]
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .slice(0, 5)
    .map(u => ({
      name: u.name,
      points: u.points || 0,
      shiftsCompleted: shifts.filter(s => Array.isArray(s.presentVolunteers) && s.presentVolunteers.includes(u.id)).length,
      hours: shifts
        .filter(s => Array.isArray(s.presentVolunteers) && s.presentVolunteers.includes(u.id))
        .reduce((sum, s) => {
          if (!s.startTime || !s.endTime) return sum
          const [sh, sm] = s.startTime.split(':').map(Number)
          const [eh, em] = s.endTime.split(':').map(Number)
          const diff = (eh * 60 + em) - (sh * 60 + sm)
          return sum + Math.max(0, diff / 60)
        }, 0)
    }))

  // Monthly trends (optioneel: hier kun je zelf per maand aggregeren)
  // Voorbeeld: aantal shiften, uren, punten per maand
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1
    const monthShifts = shifts.filter(s => {
      const [year, m] = s.date.split('-').map(Number)
      return year === thisYear && m === month
    })
    const volunteers = new Set(monthShifts.flatMap(s => s.assignedVolunteers || []))
    const hours = monthShifts.reduce((sum, s) => {
      if (!s.startTime || !s.endTime) return sum
      const [sh, sm] = s.startTime.split(':').map(Number)
      const [eh, em] = s.endTime.split(':').map(Number)
      const diff = (eh * 60 + em) - (sh * 60 + sm)
      return sum + Math.max(0, diff / 60)
    }, 0)
    const points = monthShifts.reduce((sum, s) => sum + (s.points || 0), 0)
    return {
      month: new Date(0, i).toLocaleString('default', { month: 'short' }),
      volunteers: volunteers.size,
      hours,
      points
    }
  }).filter(data => data.hours > 0 || data.points > 0 || data.volunteers > 0)

  const overallStats = {
    totalVolunteers,
    totalHours: Math.round(totalHours),
    totalShifts,
    averagePointsPerVolunteer,
    activeVolunteersThisMonth,
    completionRate
  }

  // Helper om groei te berekenen
  function getGrowth(current: number, previous: number) {
    if (previous === 0) return current > 0 ? 100 : 0
    return Math.round(((current - previous) / previous) * 100)
  }

  // Bereken aantallen voor deze en vorige maand
  const prevMonth = thisMonth === 1 ? 12 : thisMonth - 1
  const prevYear = thisMonth === 1 ? thisYear - 1 : thisYear

  const volunteersThisMonth = new Set(
    shifts
      .filter(shift => {
        const [year, month] = shift.date.split('-').map(Number)
        return year === thisYear && month === thisMonth && Array.isArray(shift.assignedVolunteers)
      })
      .flatMap(shift => shift.assignedVolunteers)
  ).size

  const volunteersPrevMonth = new Set(
    shifts
      .filter(shift => {
        const [year, month] = shift.date.split('-').map(Number)
        return year === prevYear && month === prevMonth && Array.isArray(shift.assignedVolunteers)
      })
      .flatMap(shift => shift.assignedVolunteers)
  ).size

  const hoursThisMonth = shifts
    .filter(shift => {
      const [year, month] = shift.date.split('-').map(Number)
      return year === thisYear && month === thisMonth
    })
    .reduce((sum, shift) => {
      if (!shift.startTime || !shift.endTime) return sum
      const [sh, sm] = shift.startTime.split(':').map(Number)
      const [eh, em] = shift.endTime.split(':').map(Number)
      const diff = (eh * 60 + em) - (sh * 60 + sm)
      return sum + Math.max(0, diff / 60)
    }, 0)

  const hoursPrevMonth = shifts
    .filter(shift => {
      const [year, month] = shift.date.split('-').map(Number)
      return year === prevYear && month === prevMonth
    })
    .reduce((sum, shift) => {
      if (!shift.startTime || !shift.endTime) return sum
      const [sh, sm] = shift.startTime.split(':').map(Number)
      const [eh, em] = shift.endTime.split(':').map(Number)
      const diff = (eh * 60 + em) - (sh * 60 + sm)
      return sum + Math.max(0, diff / 60)
    }, 0)

  const shiftsThisMonth = shifts.filter(shift => {
    const [year, month] = shift.date.split('-').map(Number)
    return year === thisYear && month === thisMonth
  }).length

  const shiftsPrevMonth = shifts.filter(shift => {
    const [year, month] = shift.date.split('-').map(Number)
    return year === prevYear && month === prevMonth
  }).length

  const volunteerGrowth = getGrowth(volunteersThisMonth, volunteersPrevMonth)
  const hoursGrowth = getGrowth(hoursThisMonth, hoursPrevMonth)
  const shiftsGrowth = getGrowth(shiftsThisMonth, shiftsPrevMonth)

  return (
    <div className="px-2 sm:px-0">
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
                      {volunteerGrowth >= 0 ? '+' : ''}{volunteerGrowth}%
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
                      {hoursGrowth >= 0 ? '+' : ''}{hoursGrowth}%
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
                      {shiftsGrowth >= 0 ? '+' : ''}{shiftsGrowth}%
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
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}