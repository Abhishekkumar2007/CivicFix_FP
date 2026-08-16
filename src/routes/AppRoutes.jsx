import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'
import PageLoader from '../components/common/PageLoader'
import { ROLES } from '../constants'

const Landing = lazy(() => import('../pages/public/Landing'))
const Explore = lazy(() => import('../pages/public/Explore'))
const MapPage = lazy(() => import('../pages/public/MapPage'))
const Impact = lazy(() => import('../pages/public/Impact'))
const HowItWorks = lazy(() => import('../pages/public/HowItWorks'))
const IssueDetail = lazy(() => import('../pages/public/IssueDetail'))
const NotFound = lazy(() => import('../pages/public/NotFound'))
const Forbidden = lazy(() => import('../pages/public/Forbidden'))

const Login = lazy(() => import('../pages/auth/Login'))
const Register = lazy(() => import('../pages/auth/Register'))

const ReportIssue = lazy(() => import('../pages/citizen/ReportIssue'))
const CitizenDashboard = lazy(() => import('../pages/citizen/Dashboard'))
const MyReports = lazy(() => import('../pages/citizen/MyReports'))
const CitizenNotifications = lazy(() => import('../pages/citizen/Notifications'))
const CitizenProfile = lazy(() => import('../pages/citizen/Profile'))
const CitizenSettings = lazy(() => import('../pages/citizen/Settings'))

const AuthorityDashboard = lazy(() => import('../pages/authority/Dashboard'))
const AuthorityIssues = lazy(() => import('../pages/authority/Issues'))
const AuthorityAnalytics = lazy(() => import('../pages/authority/Analytics'))
const AuthorityMap = lazy(() => import('../pages/authority/MapPage'))
const AuthorityProfile = lazy(() => import('../pages/authority/Profile'))

const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'))
const AdminIssues = lazy(() => import('../pages/admin/Issues'))
const AdminUsers = lazy(() => import('../pages/admin/Users'))
const AdminAuthorities = lazy(() => import('../pages/admin/Authorities'))
const AdminCategories = lazy(() => import('../pages/admin/Categories'))
const AdminDepartments = lazy(() => import('../pages/admin/Departments'))
const AdminAnalytics = lazy(() => import('../pages/admin/Analytics'))
const AdminMap = lazy(() => import('../pages/admin/MapPage'))
const AdminAudit = lazy(() => import('../pages/admin/Audit'))
const AdminSettings = lazy(() => import('../pages/admin/Settings'))

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/impact" element={<Impact />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/issue/:id" element={<IssueDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
        <Route path="/403" element={<Forbidden />} />

        {/* Citizen */}
        <Route path="/dashboard" element={<RoleRoute roles={[ROLES.CITIZEN]}><CitizenDashboard /></RoleRoute>} />
        <Route path="/dashboard/reports" element={<RoleRoute roles={[ROLES.CITIZEN]}><MyReports /></RoleRoute>} />
        <Route path="/dashboard/notifications" element={<RoleRoute roles={[ROLES.CITIZEN]}><CitizenNotifications /></RoleRoute>} />
        <Route path="/dashboard/profile" element={<RoleRoute roles={[ROLES.CITIZEN]}><CitizenProfile /></RoleRoute>} />
        <Route path="/dashboard/settings" element={<ProtectedRoute><CitizenSettings /></ProtectedRoute>} />

        {/* Authority */}
        <Route path="/authority" element={<RoleRoute roles={[ROLES.AUTHORITY]}><AuthorityDashboard /></RoleRoute>} />
        <Route path="/authority/issues" element={<RoleRoute roles={[ROLES.AUTHORITY]}><AuthorityIssues /></RoleRoute>} />
        <Route path="/authority/analytics" element={<RoleRoute roles={[ROLES.AUTHORITY]}><AuthorityAnalytics /></RoleRoute>} />
        <Route path="/authority/map" element={<RoleRoute roles={[ROLES.AUTHORITY]}><AuthorityMap /></RoleRoute>} />
        <Route path="/authority/profile" element={<RoleRoute roles={[ROLES.AUTHORITY]}><AuthorityProfile /></RoleRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminDashboard /></RoleRoute>} />
        <Route path="/admin/issues" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminIssues /></RoleRoute>} />
        <Route path="/admin/users" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminUsers /></RoleRoute>} />
        <Route path="/admin/authorities" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminAuthorities /></RoleRoute>} />
        <Route path="/admin/categories" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminCategories /></RoleRoute>} />
        <Route path="/admin/departments" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminDepartments /></RoleRoute>} />
        <Route path="/admin/analytics" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminAnalytics /></RoleRoute>} />
        <Route path="/admin/map" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminMap /></RoleRoute>} />
        <Route path="/admin/audit" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminAudit /></RoleRoute>} />
        <Route path="/admin/settings" element={<RoleRoute roles={[ROLES.ADMIN]}><AdminSettings /></RoleRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
