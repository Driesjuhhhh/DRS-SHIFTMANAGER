import React, { useState, useEffect } from 'react'
import { Plus, Calendar, Clock, Users, Edit, Trash2, UserPlus } from 'lucide-react'
import { ref, onValue, set, update, remove } from 'firebase/database'
import { db } from '../lib/firebaseConfig'
import { useI18n } from '../contexts/I18nContext'

interface Shift {
  id: string
  title: string
  description: string
  date: string
  startTime: string
  endTime: string
  assignedVolunteers: string[]
}

interface Volunteer {
  id: string
  name: string
  points: number
}

export default function ShiftManagement() {
  const { t } = useI18n()

  const [shifts, setShifts] = useState<Shift[]>([])
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]) // <-- haal uit db
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState<string | null>(null)
  const [editingShift, setEditingShift] = useState<Shift | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<{ id: string, title: string } | null>(null)

  const [newShift, setNewShift] = useState({
    title: '',
    description: '',
    date: '',
    startTime: '',
    endTime: ''
  })

  // Shifts ophalen uit Firebase
  useEffect(() => {
    const shiftsRef = ref(db, 'shifts')
    const unsubscribe = onValue(shiftsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        setShifts(Object.values(data))
      } else {
        setShifts([])
      }
    })
    return () => unsubscribe()
  }, [])

  // Users ophalen uit Firebase
  useEffect(() => {
    const usersRef = ref(db, 'Users')
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        // Zet om naar array
        setVolunteers(Object.values(data))
      } else {
        setVolunteers([])
      }
    })
    return () => unsubscribe()
  }, [])

  // Shift aanmaken in Firebase
  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault()
    const shift: Shift = {
      id: Date.now().toString(),
      ...newShift,
      assignedVolunteers: []
    }
    await set(ref(db, `shifts/${shift.id}`), shift)
    setNewShift({ title: '', description: '', date: '', startTime: '', endTime: '' })
    setShowCreateForm(false)
  }

  const handleAssignVolunteer = (shiftId: string, volunteerId: string) => {
    setShifts(shifts.map(shift => 
      shift.id === shiftId 
        ? { ...shift, assignedVolunteers: [...(shift.assignedVolunteers || []), volunteerId] }
        : shift
    ))
    // Update ook direct in Firebase:
    const shift = shifts.find(s => s.id === shiftId)
    const current = shift?.assignedVolunteers || []
    update(ref(db, `shifts/${shiftId}`), {
      assignedVolunteers: [...current, volunteerId]
    })
  }

  const handleRemoveVolunteer = (shiftId: string, volunteerId: string) => {
    setShifts(shifts.map(shift => 
      shift.id === shiftId 
        ? { ...shift, assignedVolunteers: shift.assignedVolunteers.filter(id => id !== volunteerId) }
        : shift
    ))
  }

  // Shift verwijderen in Firebase
  const handleDeleteShift = async (shiftId: string) => {
    await remove(ref(db, `shifts/${shiftId}`))
  }

  const confirmDeleteShift = async () => {
    if (showDeleteModal) {
      await remove(ref(db, `shifts/${showDeleteModal.id}`))
      setShifts(shifts.filter(shift => shift.id !== showDeleteModal.id))
      setShowDeleteModal(null)
    }
  }

  // Shift updaten in Firebase
  const handleUpdateShift = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingShift) return
    await update(ref(db, `shifts/${editingShift.id}`), editingShift)
    setEditingShift(null)
  }

  const calculateHours = (startTime: string, endTime: string) => {
    const start = parseInt(startTime.split(':')[0])
    const end = parseInt(endTime.split(':')[0])
    return end - start
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('shiftManagement.title')}</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {t('shiftManagement.subtitle')}
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('shiftManagement.newShift')}
        </button>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-xs sm:max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('shiftManagement.createShift')}</h3>
            </div>
            <form onSubmit={handleCreateShift} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.title')}</label>
                <input
                  type="text"
                  required
                  value={newShift.title}
                  onChange={(e) => setNewShift({ ...newShift, title: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.description')}</label>
                <textarea
                  value={newShift.description}
                  onChange={(e) => setNewShift({ ...newShift, description: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.date')}</label>
                <input
                  type="date"
                  required
                  value={newShift.date}
                  onChange={(e) => setNewShift({ ...newShift, date: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.startTime')}</label>
                  <input
                    type="time"
                    required
                    value={newShift.startTime}
                    onChange={(e) => setNewShift({ ...newShift, startTime: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.endTime')}</label>
                  <input
                    type="time"
                    required
                    value={newShift.endTime}
                    onChange={(e) => setNewShift({ ...newShift, endTime: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  {t('shiftManagement.cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
                >
                  {t('shiftManagement.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {shifts.map((shift) => (
          <div key={shift.id} className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 transition-colors duration-200">
            <div className="px-2 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">{shift.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{shift.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                    onClick={() => setEditingShift(shift)}
                    title={t('Bewerken')}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
                    onClick={() => setShowDeleteModal({ id: shift.id, title: shift.title })}
                    title={t('Verwijderen')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="px-2 py-3 sm:px-6 sm:py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Calendar className="h-4 w-4 mr-2" />
                  {shift.date}
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Clock className="h-4 w-4 mr-2" />
                  {shift.startTime} - {shift.endTime}
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Users className="h-4 w-4 mr-2" />
                  {(shift.assignedVolunteers?.length || 0)} {t('shiftManagement.volunteers')} • {calculateHours(shift.startTime, shift.endTime)} {t('shiftManagement.hours')}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.assignedVolunteers')}:</span>
                  {(shift.assignedVolunteers?.length || 0) === 0 ? (
                    <span className="text-sm text-gray-500 dark:text-gray-400">{t('shiftManagement.noVolunteers')}</span>
                  ) : (
                    <div className="flex items-center space-x-2">
                      {(shift.assignedVolunteers || []).map((volunteerId) => {
                        const volunteer = volunteers.find(v => v.id === volunteerId)
                        return volunteer ? (
                          <div key={volunteerId} className="flex items-center bg-blue-100 dark:bg-blue-900/20 px-2 py-1 rounded text-sm text-blue-800 dark:text-blue-200">
                            <span>{volunteer.name}</span>
                            <button
                              onClick={() => handleRemoveVolunteer(shift.id, volunteerId)}
                              className="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              ×
                            </button>
                          </div>
                        ) : null
                      })}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setShowAssignModal(shift.id)}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors duration-200"
                >
                  <UserPlus className="h-3 w-3 mr-1" />
                  {t('shiftManagement.assign')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAssignModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-xs sm:max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('shiftManagement.assignVolunteer')}</h3>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {volunteers
                  .filter(v => {
                    const shift = shifts.find(s => s.id === showAssignModal)
                    const assigned = shift?.assignedVolunteers || []
                    return !assigned.includes(v.id)
                  })
                  .map((volunteer) => (
                  <div
                    key={volunteer.id}
                    className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors duration-200"
                    onClick={() => {
                      handleAssignVolunteer(showAssignModal, volunteer.id)
                      setShowAssignModal(null)
                    }}
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{volunteer.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{volunteer.points} {t('shiftManagement.points')}</p>
                    </div>
                    <UserPlus className="h-4 w-4 text-gray-400" />
                  </div>
                ))}
              </div>
              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setShowAssignModal(null)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  {t('shiftManagement.close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{t('deleteShiftTitle')}</h2>
            <p className="mb-6 text-gray-700 dark:text-gray-300">
              {t('deleteShiftText')} <span className="font-bold">{showDeleteModal.title}</span> {t('deleteShiftConfirm')}
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                {t('shiftManagement.cancel')}
              </button>
              <button
                onClick={confirmDeleteShift}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
              >
                {t('shiftManagement.delete') || t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('shiftManagement.editShift') || 'Shift bewerken'}</h3>
              <button
                onClick={() => setEditingShift(null)}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                title={t('Annuleren')}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleUpdateShift} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.title')}</label>
                <input
                  type="text"
                  required
                  value={editingShift.title}
                  onChange={e => setEditingShift({ ...editingShift, title: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.description')}</label>
                <textarea
                  required
                  value={editingShift.description}
                  onChange={e => setEditingShift({ ...editingShift, description: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.date')}</label>
                <input
                  type="date"
                  required
                  value={editingShift.date}
                  onChange={e => setEditingShift({ ...editingShift, date: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.startTime')}</label>
                  <input
                    type="time"
                    required
                    value={editingShift.startTime}
                    onChange={e => setEditingShift({ ...editingShift, startTime: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('shiftManagement.endTime')}</label>
                  <input
                    type="time"
                    required
                    value={editingShift.endTime}
                    onChange={e => setEditingShift({ ...editingShift, endTime: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingShift(null)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  {t('Annuleren')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition"
                >
                  {t('Opslaan')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}