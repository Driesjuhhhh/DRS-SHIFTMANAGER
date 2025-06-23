import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, UserPlus, Shield, User as UserIcon, Crown, Award, Calendar, Clock, Mail, Filter } from 'lucide-react'
import { format } from 'date-fns'
import { nl } from 'date-fns/locale'
import { ref, onValue, set, update, remove, push } from 'firebase/database'
import { db } from '../lib/firebaseConfig'
import { User } from '../contexts/AuthContext'
import { useAuth } from '../contexts/AuthContext'
import { useI18n } from '../contexts/I18nContext'

export default function UserVolunteerManagement() {
  const { t } = useI18n()
  // Combineer users en vrijwilligers in één lijst
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState<string>('all')
  const [sortBy, setSortBy] = useState('points')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<{ id: string, name: string } | null>(null)

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'volunteer' as 'admin' | 'board' | 'volunteer',
    unique_code: '' // <-- voeg toe
  })

  const { user: currentUser } = useAuth()

  // Firebase users ophalen
  useEffect(() => {
    const usersRef = ref(db, 'Users')
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        setUsers(Object.values(data))
      } else {
        setUsers([])
      }
    })
    return () => unsubscribe()
  }, [])

  const generateUniqueCode = (role: string, existingUsers: User[]) => {
    const prefix = role.toUpperCase()
    const existingCodes = existingUsers
      .filter(u => u.unique_code.startsWith(prefix))
      .map(u => parseInt(u.unique_code.replace(prefix, '')))
    const nextNumber = Math.max(0, ...existingCodes) + 1
    return `${prefix}${nextNumber.toString().padStart(3, '0')}`
  }

  // User aanmaken in Firebase
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    // Bestuursleden mogen alleen vrijwilligers aanmaken
    if (currentUser?.role === 'board' && newUser.role !== 'volunteer') {
      alert(t('onlyVolunteerByBoard'))
      return
    }
    const user: User = {
      id: Date.now().toString(),
      unique_code: newUser.unique_code,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      points: 0,
      last_login: '',
      created_at: new Date().toISOString(),
      is_active: true
    }
    await set(ref(db, `Users/${user.unique_code}`), user)
    setNewUser({ name: '', email: '', role: 'volunteer', unique_code: '' })
    setShowCreateForm(false)
  }

  // User updaten in Firebase
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    await update(ref(db, `Users/${editingUser.unique_code}`), editingUser)
    setEditingUser(null)
  }

  // User activeren/deactiveren in Firebase
  const handleToggleActive = async (unique_code: string) => {
    const user = users.find(u => u.unique_code === unique_code)
    if (user) {
      await update(ref(db, `Users/${unique_code}`), { is_active: !user.is_active })
    }
  }

  // User verwijderen in Firebase
  const handleDeleteUser = async (unique_code: string) => {
    await remove(ref(db, `Users/${unique_code}`))
  }

  // Filter en sorteer
  const filteredUsers = users
    .filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.unique_code.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesRole = filterRole === 'all' || user.role === filterRole
      return matchesSearch && matchesRole
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'points':
          return (b.points || 0) - (a.points || 0)
        case 'name':
          return a.name.localeCompare(b.name)
        case 'last_login':
          return new Date(b.last_login || '').getTime() - new Date(a.last_login || '').getTime()
        default:
          return 0
      }
    })

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Crown className="h-4 w-4 text-purple-600" />
      case 'board':
        return <Shield className="h-4 w-4 text-blue-600" />
      default:
        return <UserIcon className="h-4 w-4 text-emerald-600" />
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800'
      case 'board':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-emerald-100 text-emerald-800'
    }
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin':
        return t('admin')
      case 'board':
        return t('board')
      default:
        return t('volunteer')
    }
  }

  // Statistieken voor cards
  const stats = {
    total: users.length,
    active: users.filter(u => u.is_active).length,
    admins: users.filter(u => u.role === 'admin').length,
    board: users.filter(u => u.role === 'board').length,
    volunteers: users.filter(u => u.role === 'volunteer').length,
    totalPoints: users.reduce((sum, u) => sum + (u.points || 0), 0),
    averagePoints: users.filter(u => u.role === 'volunteer').length > 0
      ? Math.round(users.filter(u => u.role === 'volunteer').reduce((sum, u) => sum + (u.points || 0), 0) / users.filter(u => u.role === 'volunteer').length * 10) / 10
      : 0
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('userManagement')}</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {/* Voeg eventueel een extra key toe in je translations */}
          {t('manageAllUsersAndVolunteers')}
        </p>
      </div>

      {/* Statistieken Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        <div className="card">
          <div className="p-5">
            <div className="flex items-center">
              <UserIcon className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              <div className="ml-5">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{t('total')}</dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">{stats.total}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="p-5">
            <div className="flex items-center">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <div className="ml-5">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{t('active')}</dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">{stats.active}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="p-5">
            <div className="flex items-center">
              <Crown className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              <div className="ml-5">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{t('admins')}</dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">{stats.admins}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="p-5">
            <div className="flex items-center">
              <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              <div className="ml-5">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{t('boardShort')}</dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">{stats.board}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="p-5">
            <div className="flex items-center">
              <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              <div className="ml-5">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{t('avgPointsVolunteers')}</dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">{stats.averagePoints}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort */}
      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 mb-6 transition-colors duration-200">
        <div className="px-6 py-4 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 input"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="input w-auto"
            >
              <option value="all">{t('allRoles')}</option>
              <option value="admin">{t('admin')}</option>
              <option value="board">{t('board')}</option>
              <option value="volunteer">{t('volunteer')}</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input w-auto"
            >
              <option value="points">{t('pointsHighLow')}</option>
              <option value="name">{t('nameAZ')}</option>
              <option value="last_login">{t('lastLogin')}</option>
            </select>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('newUser')}
          </button>
        </div>
      </div>

      {/* Gebruikers & Vrijwilligers Table */}
      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('user')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('role')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('uniqueCode')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('status')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('points')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('lastLogin')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getRoleIcon(user.role)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      {getRoleText(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-white">
                    {user.unique_code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.is_active ? t('Actief') : t('Inactief')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {user.points}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {user.last_login 
                      ? format(new Date(user.last_login), 'dd MMM yyyy HH:mm', { locale: nl })
                      : t('Nooit')
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {/* Alleen tonen als: 
                          - je bent admin EN de user is volunteer of board
                          - of je bent board EN de user is volunteer
                      */}
                      {(currentUser?.role === 'admin' && (user.role === 'admin' ? user.unique_code === currentUser.unique_code : true)) ||
                       (currentUser?.role === 'board' && user.role === 'volunteer') ? (
                        <>
                          <button
                            onClick={() => setEditingUser(user)}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 transition-colors duration-200"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleToggleActive(user.unique_code)}
                            className={`${user.is_active ? 'text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300' : 'text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300'} transition-colors duration-200`}
                          >
                            {user.is_active ? '⏸' : '▶'}
                          </button>
                          <button
                            onClick={() => setShowDeleteModal({ id: user.unique_code, name: user.name })}
                            className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 transition-colors duration-200"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-xs sm:max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('createUser')}</h3>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('name')}</label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('email')}</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('roleLabel')}</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'admin' | 'board' | 'volunteer' })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={currentUser?.role === 'board'} // bestuursleden kunnen niet kiezen
                >
                  {currentUser?.role === 'admin' && (
                    <>
                      <option value="admin">{t('admin')}</option>
                      <option value="board">{t('board')}</option>
                    </>
                  )}
                  <option value="volunteer">{t('volunteer')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('uniqueCodeLabel')}</label>
                <input
                  type="text"
                  required
                  value={newUser.unique_code}
                  onChange={(e) => setNewUser({ ...newUser, unique_code: e.target.value.toUpperCase() })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  placeholder="0000"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
                >
                  {t('create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-xs sm:max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('editUser')}</h3>
            </div>
            <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('name')}</label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('email')}</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('roleLabel')}</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as 'admin' | 'board' | 'volunteer' })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="volunteer">{t('volunteer')}</option>
                  <option value="board">{t('board')}</option>
                  <option value="admin">{t('admin')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('uniqueCodeLabel')}</label>
                <input
                  type="text"
                  value={editingUser.unique_code}
                  onChange={(e) => setEditingUser({ ...editingUser, unique_code: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{t('deleteUserTitle')}</h2>
            <p className="mb-6 text-gray-700 dark:text-gray-300">
              {t('deleteUserText')} <span className="font-bold">{showDeleteModal.name}</span> {t('deleteUserConfirm')}
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                {t('cancel')}
              </button>
              <button
                onClick={() => {
                  handleDeleteUser(showDeleteModal.id)
                  setShowDeleteModal(null)
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
              >
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}






