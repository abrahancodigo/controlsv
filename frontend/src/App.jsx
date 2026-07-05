import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import Login from './pages/auth/Login'
import Dashboard from './pages/dashboard/Dashboard'
import Companies from './pages/admin/Companies'
import Users from './pages/admin/Users'
import VehiclesList from './pages/vehicles/VehiclesList'
import VehicleForm from './pages/vehicles/VehicleForm'
import VehicleDetail from './pages/vehicles/VehicleDetail'
import DriversList from './pages/drivers/DriversList'
import DriverForm from './pages/drivers/DriverForm'
import Assignments from './pages/assignments/Assignments'
import MaintenanceList from './pages/maintenance/MaintenanceList'
import MaintenanceForm from './pages/maintenance/MaintenanceForm'
import InventoryList from './pages/inventory/InventoryList'
import InventoryForm from './pages/inventory/InventoryForm'
import FuelList from './pages/fuel/FuelList'
import FuelForm from './pages/fuel/FuelForm'
import CostsList from './pages/costs/CostsList'
import CostForm from './pages/costs/CostForm'
import Reports from './pages/reports/Reports'

export default function App() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <MainLayout>
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="admin/companies" element={<ProtectedRoute roles={['superadmin']}><Companies /></ProtectedRoute>} />
              <Route path="admin/users" element={<ProtectedRoute roles={['superadmin', 'company_admin']}><Users /></ProtectedRoute>} />
              <Route path="vehicles" element={<VehiclesList />} />
              <Route path="vehicles/new" element={<VehicleForm />} />
              <Route path="vehicles/:id" element={<VehicleDetail />} />
              <Route path="vehicles/:id/edit" element={<VehicleForm />} />
              <Route path="drivers" element={<DriversList />} />
              <Route path="drivers/new" element={<DriverForm />} />
              <Route path="drivers/:id/edit" element={<DriverForm />} />
              <Route path="assignments" element={<Assignments />} />
              <Route path="maintenance" element={<MaintenanceList />} />
              <Route path="maintenance/new" element={<MaintenanceForm />} />
              <Route path="maintenance/:id/edit" element={<MaintenanceForm />} />
              <Route path="inventory" element={<InventoryList />} />
              <Route path="inventory/new" element={<InventoryForm />} />
              <Route path="inventory/:id/edit" element={<InventoryForm />} />
              <Route path="fuel" element={<FuelList />} />
              <Route path="fuel/new" element={<FuelForm />} />
              <Route path="fuel/:id/edit" element={<FuelForm />} />
              <Route path="costs" element={<CostsList />} />
              <Route path="costs/new" element={<CostForm />} />
              <Route path="costs/:id/edit" element={<CostForm />} />
              <Route path="reports" element={<ProtectedRoute roles={['superadmin', 'company_admin', 'viewer']}><Reports /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </ProtectedRoute>
      } />
    </Routes>
  )
}
