import React, { useState } from 'react'
import { useI18n } from '../contexts/I18nContext'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

// Demo gebruikerslijst (id => naam)
const users = [
  { id: '1', name: 'Sarah Administrator' },
  { id: '2', name: 'John van der Berg' },
  { id: '3', name: 'Emma de Vries' },
  { id: '4', name: 'Pieter Jansen' }
]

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

// Demo data, vervang door je eigen data of haal uit context/api
const today = new Date();
const pad = (n: number) => n.toString().padStart(2, '0');
const formatDate = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Demo shifts voor meerdere maanden
const demoShifts: Shift[] = [
  // huidige maand
  {
    id: '1',
    title: 'Evenement Setup',
    date: formatDate(today),
    startTime: '09:00',
    endTime: '17:00',
    assignedVolunteers: ['3', '1', '2'],
    role: 'admin',
    description: 'Opbouw van het evenement in de grote zaal'
  },
  {
    id: '4',
    title: 'Informatie Balie',
    date: formatDate(today),
    startTime: '17:00',
    endTime: '21:00',
    assignedVolunteers: ['2', '1', '3'],
    role: 'volunteer',
    description: 'Informatiepunt bemannen voor bezoekers'
  },
  {
    id: '2',
    title: 'Catering Hulp',
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)),
    startTime: '12:00',
    endTime: '18:00',
    assignedVolunteers: ['3'],
    role: 'board',
    description: 'Ondersteuning bij de catering tijdens het evenement'
  },
  {
    id: '3',
    title: 'Vrijwilligersbalie',
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)),
    startTime: '10:00',
    endTime: '14:00',
    assignedVolunteers: ['1', '3'],
    role: 'volunteer',
    description: 'Balie bemannen voor vrijwilligers'
  },
  // volgende maand
  {
    id: '5',
    title: 'Zomerfeest',
    date: formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 5)),
    startTime: '14:00',
    endTime: '22:00',
    assignedVolunteers: ['2', '4', '3'],
    role: 'volunteer',
    description: 'Zomerfeest organiseren'
  },
  {
    id: '6',
    title: 'Bestuursvergadering',
    date: formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 12)),
    startTime: '19:00',
    endTime: '21:00',
    assignedVolunteers: ['1', '2'],
    role: 'board',
    description: 'Maandelijkse bestuursvergadering'
  },
  // vorige maand
  {
    id: '7',
    title: 'Opruimen',
    date: formatDate(new Date(today.getFullYear(), today.getMonth() - 1, 28)),
    startTime: '10:00',
    endTime: '13:00',
    assignedVolunteers: ['3', '1', '2'],
    role: 'volunteer',
    description: 'Zaal opruimen na evenement'
  }
]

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
  const shiftDate = new Date(shift.date)
  const [startHour, startMin] = shift.startTime.split(':').map(Number)
  const [endHour, endMin] = shift.endTime.split(':').map(Number)
  const start = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour, startMin)
  const end = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), endHour, endMin)
  return now >= start && now <= end
}

// Helper om te bepalen of een shift vandaag nog moet starten
function isShiftUpcomingToday(shift: Shift) {
  const now = new Date()
  const shiftDate = new Date(shift.date)
  const [startHour, startMin] = shift.startTime.split(':').map(Number)
  const start = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour, startMin)
  // Vandaag, maar starttijd is later dan nu
  return (
    shiftDate.getFullYear() === now.getFullYear() &&
    shiftDate.getMonth() === now.getMonth() &&
    shiftDate.getDate() === now.getDate() &&
    start > now
  )
}

// Helper om te bepalen of een shift in de toekomst (vanaf nu) is
function isShiftUpcomingFuture(shift: Shift) {
  const now = new Date()
  const shiftDate = new Date(shift.date)
  const [startHour, startMin] = shift.startTime.split(':').map(Number)
  const start = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour, startMin)
  return start > now
}

// Helper om te bepalen of een shift afgelopen is
function isShiftPast(shift: Shift) {
  const now = new Date()
  const shiftDate = new Date(shift.date)
  const [endHour, endMin] = shift.endTime.split(':').map(Number)
  const end = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), endHour, endMin)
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

// Helper om id naar naam te vertalen
function getUserName(id: string) {
  const user = users.find(u => u.id === id)
  return user ? user.name : id
}

export default function ShiftsCalendarPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate() // <-- toevoegen
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null)

  // Maandnavigatie
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const [currentYear, setCurrentYear] = useState(today.getFullYear())

  // Dagen van geselecteerde maand
  const days = getDaysInMonth(currentYear, currentMonth)

  // Groepeer shifts per dag voor geselecteerde maand
  const shiftsByDate: { [date: string]: Shift[] } = {}
  for (const shift of demoShifts) {
    const shiftDate = new Date(shift.date)
    if (
      shiftDate.getFullYear() === currentYear &&
      shiftDate.getMonth() === currentMonth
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