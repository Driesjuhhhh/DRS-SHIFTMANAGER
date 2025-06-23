import React, { useEffect, useState } from 'react'
import { useI18n } from '../contexts/I18nContext'
import { useAuth } from '../contexts/AuthContext'
import { ref, onValue } from 'firebase/database'
import { db } from '../lib/firebaseConfig'



type Shift = {
  id: string
  title: string
  date: string // 'YYYY-MM-DD'
  startTime: string // 'HH:mm'
  endTime: string // 'HH:mm'
  assignedVolunteers?: string[]
  role?: string // 'admin' | 'board' | 'volunteer'
  description?: string
}

// Helper om alle dagen van een maand te krijgen
function getDaysInMonth(year: number, month: number) {
  const date = new Date(year, month, 1)
  const days = []
  while (date.getMonth() === month) {
    days.push(new Date(date))
    date.setDate(date.getDate() + 1)
  }
  return days
}

// Helper om te bepalen of een shift nu bezig is
function isShiftOngoing(shift: Shift) {
  const now = new Date()
  const [year, month, day] = shift.date.split('-').map(Number)
  const [startHour, startMin] = shift.startTime.split(':').map(Number)
  const [endHour, endMin] = shift.endTime.split(':').map(Number)
  const start = new Date(year, month - 1, day, startHour, startMin)
  const end = new Date(year, month - 1, day, endHour, endMin)
  return now >= start && now <= end
}

// Helper om te bepalen of een shift vandaag nog moet starten
function isShiftUpcomingToday(shift: Shift) {
  const now = new Date()
  const [year, month, day] = shift.date.split('-').map(Number)
  const [startHour, startMin] = shift.startTime.split(':').map(Number)
  const start = new Date(year, month - 1, day, startHour, startMin)
  return (
    year === now.getFullYear() &&
    month - 1 === now.getMonth() &&
    day === now.getDate() &&
    start > now
  )
}

// Helper om te bepalen of een shift in de toekomst (vanaf nu) is
function isShiftUpcomingFuture(shift: Shift) {
  const now = new Date()
  const [year, month, day] = shift.date.split('-').map(Number)
  const [startHour, startMin] = shift.startTime.split(':').map(Number)
  const start = new Date(year, month - 1, day, startHour, startMin)
  return start > now
}

// Helper om te bepalen of een shift afgelopen is
function isShiftPast(shift: Shift) {
  const now = new Date()
  const [year, month, day] = shift.date.split('-').map(Number)
  const [endHour, endMin] = shift.endTime.split(':').map(Number)
  const end = new Date(year, month - 1, day, endHour, endMin)
  return end < now
}

// Kleur bepalen per shift
function getShiftColor(shift: Shift, user: any) {
  const isOwnShift = shift.assignedVolunteers?.includes(user?.id)

  // 1. Altijd grijs als shift afgelopen is
  if (isShiftPast(shift)) {
    return 'bg-gray-300 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
  }
  // 2. Prioriteit: rood als eigen shift bezig is
  if (isOwnShift && isShiftOngoing(shift)) {
    return 'bg-red-600 text-white'
  }
  // 3. Groen als eigen shift nog moet starten (vandaag of later)
  if (isOwnShift && isShiftUpcomingFuture(shift)) {
    return 'bg-green-500 text-white'
  }
  // 4. Admin/board: aankomende shiften van anderen (waar je id niet in zit) zijn blauw
  if (
    (user?.role === 'admin' || user?.role === 'board') &&
    !isOwnShift &&
    isShiftUpcomingFuture(shift)
  ) {
    return 'bg-blue-500 text-white'
  }
  // 5. Admin/board: overige shiften van anderen zijn ook blauw
  if ((user?.role === 'admin' || user?.role === 'board') && !isOwnShift) {
    return 'bg-blue-500 text-white'
  }
  // 6. Vrijwilliger: grijs voor niet-eigen shiften
  return 'bg-gray-300 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
}

// Helper om een Date object om te zetten naar 'YYYY-MM-DD'
function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function ShiftsCalendarPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const [shifts, setShifts] = useState<Shift[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null)

  useEffect(() => {
    const shiftsRef = ref(db, 'shifts')
    const unsubShifts = onValue(shiftsRef, (snap) => {
      const data = snap.val()
      setShifts(data ? Object.values(data) : [])
    })
    const usersRef = ref(db, 'Users')
    const unsubUsers = onValue(usersRef, (snap) => {
      const data = snap.val()
      setUsers(data ? Object.values(data) : [])
    })
    return () => {
      unsubShifts()
      unsubUsers()
    }
  }, [])

  // Maandnavigatie
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth())
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())

  // Dagen van geselecteerde maand
  const days = getDaysInMonth(currentYear, currentMonth)

  // Voeg deze regel toe:
  const today = new Date()

  // Groepeer shifts per dag voor geselecteerde maand (gebruik nu Firebase-data)
  const shiftsByDate: { [date: string]: Shift[] } = {}
  for (const shift of shifts) {
    // Gebruik split om jaar, maand, dag te pakken
    const [year, month, day] = shift.date.split('-').map(Number)
    const shiftDate = new Date(year, month - 1, day)
    if (
      year === currentYear &&
      month - 1 === currentMonth // let op: maand is 0-based in JS Date
    ) {
      if (!shiftsByDate[shift.date]) shiftsByDate[shift.date] = []
      shiftsByDate[shift.date].push(shift)
    }
  }

  // Filter shifts voor vrijwilligers: alleen eigen shiften tonen
  let filteredShiftsByDate = shiftsByDate
  if (user?.role === 'volunteer') {
    filteredShiftsByDate = {}
    for (const [date, shifts] of Object.entries(shiftsByDate)) {
      const ownShifts = shifts.filter(shift => shift.assignedVolunteers?.includes(user.id))
      if (ownShifts.length > 0) {
        filteredShiftsByDate[date] = ownShifts
      }
    }
  }

  // Weekdagen (NL/EN)
  const weekDays = [
    t('calendar.monday') || 'Ma',
    t('calendar.tuesday') || 'Di',
    t('calendar.wednesday') || 'Wo',
    t('calendar.thursday') || 'Do',
    t('calendar.friday') || 'Vr',
    t('calendar.saturday') || 'Za',
    t('calendar.sunday') || 'Zo'
  ]

  // Eerste dag van de maand (0=Zondag, 1=Maandag, ...)
  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  // In NL begint de week op maandag, dus corrigeer
  const offset = firstDay === 0 ? 6 : firstDay - 1

  // Maandnavigatie handlers
  function goToPrevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(currentYear - 1)
    } else {
      setCurrentMonth(currentMonth - 1)
    }
  }
  function goToNextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(currentYear + 1)
    } else {
      setCurrentMonth(currentMonth + 1)
    }
  }

  // Pas getUserName aan zodat hij users uit state gebruikt
  function getUserName(id: string) {
    const u = users.find(u => u.id === id || u.unique_code === id)
    return u ? u.name : id
  }

  return (
    <div className="px-4 sm:px-0 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('shiftManagement.title') || 'Shiften Kalender'}</h1>
      <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">{t('shiftManagement.subtitle') || 'Bekijk alle shiften in kalenderweergave'}</p>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-2 sm:p-4 overflow-x-auto min-w-[320px]">
        {/* Kalender header */}
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={goToPrevMonth}
            className="px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Vorige maand"
          >
            &lt;
          </button>
          <span className="text-lg font-semibold text-gray-900 dark:text-white">
            {new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long' })} {currentYear}
          </span>
          <button
            onClick={goToNextMonth}
            className="px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Volgende maand"
          >
            &gt;
          </button>
        </div>
        {/* Weekdagen */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekDays.map((wd, i) => (
            <div key={i} className="text-xs font-semibold text-gray-500 dark:text-gray-400 text-center py-1">{wd}</div>
          ))}
        </div>
        {/* Dagen */}
        <div className="grid grid-cols-7 gap-1">
          {/* Lege cellen voor offset */}
          {Array.from({ length: offset }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {days.map((date) => {
            const dateStr = formatDate(date)
            const isToday =
              date.getFullYear() === today.getFullYear() &&
              date.getMonth() === today.getMonth() &&
              date.getDate() === today.getDate()
            return (
              <div
                key={dateStr}
                className={`min-h-[80px] border border-gray-200 dark:border-gray-700 rounded-lg p-1 flex flex-col items-stretch bg-gray-50 dark:bg-gray-900 relative`}
              >
                <div className={`text-xs text-right pr-1 ${isToday ? 'font-bold text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {date.getDate()}
                </div>
                <div className="flex flex-col gap-1 mt-1">
                  {(filteredShiftsByDate[dateStr] || []).map(shift => (
                    <button
                      key={shift.id}
                      type="button"
                      className={`text-xs rounded px-1 py-0.5 truncate cursor-pointer ${getShiftColor(shift, user)} transition-colors outline-none focus:ring-2 focus:ring-blue-500`}
                      title={`${shift.title} (${shift.startTime} - ${shift.endTime})`}
                      onClick={() => setSelectedShift(shift)}
                    >
                      {shift.title}
                      <span className="ml-1 text-[10px] opacity-70">
                        {shift.startTime}-{shift.endTime}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {/* Legenda */}
      <div className="mt-6 flex flex-wrap gap-4">
        <div className="flex items-center space-x-2">
          <span className="inline-block w-4 h-4 rounded bg-red-600"></span>
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t('shiftManagement.busy') || 'Bezig (nu)'}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="inline-block w-4 h-4 rounded bg-green-500"></span>
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t('shiftManagement.upcoming') || 'Aankomend (eigen)'}
          </span>
        </div>
        {(user?.role === 'admin' || user?.role === 'board') && (
          <div className="flex items-center space-x-2">
            <span className="inline-block w-4 h-4 rounded bg-blue-500"></span>
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {t('shiftManagement.other') || 'Andere shiften'}
            </span>
          </div>
        )}
        <div className="flex items-center space-x-2">
          <span className="inline-block w-4 h-4 rounded bg-gray-300 dark:bg-gray-700"></span>
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t('shiftManagement.otherDay') || 'Niet jouw shift'}
          </span>
        </div>
      </div>

      {/* Shift detail modal */}
      {selectedShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{selectedShift.title}</h2>
            <p className="mb-2 text-gray-700 dark:text-gray-300">{selectedShift.description}</p>
            <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">
              <strong>{t('shiftManagement.date')}:</strong> {selectedShift.date}
            </div>
            <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">
              <strong>{t('shiftManagement.startTime')}:</strong> {selectedShift.startTime}
              <br />
              <strong>{t('shiftManagement.endTime')}:</strong> {selectedShift.endTime}
            </div>
            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              <strong>{t('shiftManagement.assignedVolunteers')}:</strong>{' '}
              {selectedShift.assignedVolunteers && selectedShift.assignedVolunteers.length > 0
                ? selectedShift.assignedVolunteers.map(id => getUserName(id)).join(', ')
                : t('shiftManagement.noVolunteers')}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setSelectedShift(null)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                {t('shiftManagement.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}