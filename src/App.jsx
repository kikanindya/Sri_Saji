import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import MobileLayout from './components/MobileLayout'
import HomeBuyer from './pages/buyer/HomeBuyer'
import KantinDetail from './pages/buyer/KantinDetail'
import OrdersBuyer from './pages/buyer/OrdersBuyer'
import DashboardSeller from './pages/seller/DashboardSeller'
import DashboardOjek from './pages/driver/DashboardOjek'
import DashboardAdmin from './pages/admin/DashboardAdmin'
import ProfilePage from './pages/ProfilePage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import LandingPage from './pages/auth/LandingPage'
import RoleSelectionPage from './pages/auth/RoleSelectionPage'
const homeByRole = { Pembeli: '/', Penjual: '/penjual', Ojek: '/ojek', Admin: '/admin' }
function Protected({ roles, children }) { const { currentUser } = useAuth(); const location = useLocation(); if (!currentUser) return <Navigate to="/welcome" replace state={{ from: location.pathname }} />; return roles.includes(currentUser.role) ? children : <Navigate to={homeByRole[currentUser.role]} replace /> }
function AuthOnly({ children }) { const { currentUser } = useAuth(); return currentUser ? <Navigate to={homeByRole[currentUser.role]} replace /> : children }
function AppRoutes() { return <Routes><Route path="/welcome" element={<AuthOnly><LandingPage /></AuthOnly>} /><Route path="/role" element={<AuthOnly><RoleSelectionPage /></AuthOnly>} /><Route path="/login" element={<AuthOnly><LoginPage /></AuthOnly>} /><Route path="/register" element={<AuthOnly><RegisterPage /></AuthOnly>} /><Route path="/forgot-password" element={<AuthOnly><ForgotPasswordPage /></AuthOnly>} /><Route element={<ProtectedLayout />}><Route path="/" element={<Protected roles={['Pembeli']}><HomeBuyer /></Protected>} /><Route path="/kantin" element={<Protected roles={['Pembeli']}><HomeBuyer showAll /></Protected>} /><Route path="/kantin/:id" element={<Protected roles={['Pembeli']}><KantinDetail /></Protected>} /><Route path="/pesanan" element={<Protected roles={['Pembeli']}><OrdersBuyer /></Protected>} /><Route path="/penjual/*" element={<Protected roles={['Penjual']}><DashboardSeller /></Protected>} /><Route path="/ojek" element={<Protected roles={['Ojek']}><DashboardOjek /></Protected>} /><Route path="/admin" element={<Protected roles={['Admin']}><DashboardAdmin /></Protected>} /><Route path="/profil" element={<Protected roles={['Pembeli', 'Penjual', 'Ojek', 'Admin']}><ProfilePage /></Protected>} /></Route><Route path="*" element={<Navigate to="/welcome" replace />} /></Routes> }
function ProtectedLayout() { return <MobileLayout><Outlet /></MobileLayout> }
export default function App() { return <BrowserRouter><AuthProvider><AppWithData /></AuthProvider></BrowserRouter> }
function AppWithData() { return <AppProvider><AppRoutes /></AppProvider> }
