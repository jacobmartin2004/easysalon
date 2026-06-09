import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from '../components/ProtectedRoute.jsx'
import { DashboardLayout } from '../layouts/DashboardLayout.jsx'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import ManageQueuePage from '../pages/ManageQueuePage.jsx'
import ManageServicesPage from '../pages/ManageServicesPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import QueueStatusPage from '../pages/QueueStatusPage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'
import SalonDetailsPage from '../pages/SalonDetailsPage.jsx'
import SalonProfilePage from '../pages/SalonProfilePage.jsx'

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/salons/:salonId" element={<SalonDetailsPage />} />
          <Route path="/queue/:salonId" element={<QueueStatusPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Navigate to="/dashboard/queue" replace />} />
            <Route path="/dashboard/services" element={<ManageServicesPage />} />
            <Route path="/dashboard/queue" element={<ManageQueuePage />} />
            <Route path="/dashboard/profile" element={<SalonProfilePage />} />
            <Route path="/dashboard/overview" element={<DashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
