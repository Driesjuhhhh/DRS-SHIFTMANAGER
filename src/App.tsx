import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { I18nProvider } from './contexts/I18nContext'
import Login from './components/Login'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import ShiftManagement from './components/ShiftManagement'
import VolunteerOverview from './components/VolunteerOverview'
import Statistics from './components/Statistics'
import MyShifts from './components/MyShifts'
import UserManagement from './components/UserManagement'
import UserVolunteerManagement from './components/UserVolunteerManagement'
import ShiftsCalendarPage from './components/ShiftCalendar'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 dark:border-blue-400"></div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }
  
  return <>{children}</>
}

function BoardRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  
  if (user?.role !== 'board' && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }
  
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="my-shifts" element={
            <ProtectedRoute>
              <MyShifts />
            </ProtectedRoute>
          } />
          <Route
            path="calendar"
            element={
              <ProtectedRoute>
                <ShiftsCalendarPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="users"
            element={
              <BoardRoute>
                <UserVolunteerManagement />
              </BoardRoute>
            }
          />
          <Route
            path="shifts"
            element={
              <BoardRoute>
                <ShiftManagement />
              </BoardRoute>
            }
          />
          <Route
            path="volunteers"
            element={
              <BoardRoute>
                <Navigate to="/users" replace />
              </BoardRoute>
            }
          />
          <Route
            path="stats"
            element={
              <BoardRoute>
                <Statistics />
              </BoardRoute>
            }
          />
        </Route>
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}

export default App