import { createContext, useContext, useEffect, useRef, useState } from 'react'

const AUTH_KEY = 'sri_saji_auth'
const USERS_KEY = 'sri_saji_users'
export const DEMO_ACCOUNTS = [
  { id: 'u-buyer', name: 'Alya Mahasiswa', email: 'pembeli@srisaji.local', password: 'srisaji', role: 'Pembeli', nim: '09031282429122', faculty: 'Fakultas Lainnya', studyProgram: 'Program Studi Umum' },
  { id: 'u-seller', name: 'Ibu Sari', email: 'penjual@srisaji.local', password: 'srisaji', role: 'Penjual', faculty: 'Fakultas Lainnya', canteenId: 'k-demo-1' },
  { id: 'u-driver', name: 'Rian Ojek', email: 'ojek@srisaji.local', password: 'srisaji', role: 'Ojek' },
  { id: 'u-admin', name: 'Admin Sri Saji', email: 'admin@srisaji.local', password: 'srisaji', role: 'Admin' },
]
const AuthContext = createContext(null)
function readUsers() { try { const saved = JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); const demoIds = new Set(DEMO_ACCOUNTS.map((user) => user.id)); const demoUsers = DEMO_ACCOUNTS.map((account) => ({ ...account, ...(saved.find((user) => user.id === account.id) || {}) , email: account.email, password: account.password, role: account.role })); return [...demoUsers, ...saved.filter((user) => !demoIds.has(user.id) && !DEMO_ACCOUNTS.some((account) => account.email === user.email))] } catch { return DEMO_ACCOUNTS } }

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(readUsers); const [session, setSession] = useState(() => { try { return JSON.parse(sessionStorage.getItem(AUTH_KEY)) } catch { return null } }); const userChannel = useRef(null); const remoteUsers = useRef(false)
  useEffect(() => { localStorage.setItem(USERS_KEY, JSON.stringify(users)); if (!remoteUsers.current) userChannel.current?.postMessage(users); remoteUsers.current = false }, [users])
  useEffect(() => { if ('BroadcastChannel' in window) { userChannel.current = new BroadcastChannel('sri-saji-users'); userChannel.current.onmessage = ({ data }) => { if (Array.isArray(data)) { remoteUsers.current = true; setUsers(data) } } } const onStorage = (event) => { if (event.key !== USERS_KEY || !event.newValue) return; try { remoteUsers.current = true; setUsers(JSON.parse(event.newValue)) } catch { /* ignore corrupt external user data */ } }; window.addEventListener('storage', onStorage); return () => { window.removeEventListener('storage', onStorage); userChannel.current?.close(); userChannel.current = null } }, [])
  useEffect(() => { sessionStorage.removeItem(AUTH_KEY); if (session) { sessionStorage.setItem(AUTH_KEY, JSON.stringify(session)); if (session.remember) localStorage.setItem('sri_saji_remember_email', session.email) } }, [session])
  const login = (email, password, remember = true, selectedRole = '') => { const normalizedEmail = email.trim().toLowerCase(); const user = users.find((item) => item.email?.trim().toLowerCase() === normalizedEmail && item.password === password); if (!user) return { ok: false, message: 'Email atau password tidak sesuai.' }; if (selectedRole && user.role !== selectedRole) return { ok: false, message: `Akun ini terdaftar sebagai ${user.role}, bukan ${selectedRole}.` }; setSession({ userId: user.id, email: user.email, remember }); return { ok: true, user } }
  const register = (data) => { if (users.some((item) => item.email?.toLowerCase() === data.email.toLowerCase())) return { ok: false, message: 'Email sudah terdaftar.' }; const user = { ...data, id: `u-${Date.now()}`, role: 'Pembeli' }; setUsers((items) => [...items, user]); setSession({ userId: user.id, email: user.email, remember: true }); return { ok: true, user } }
  const logout = () => { sessionStorage.removeItem(AUTH_KEY); setSession(null) }
  const currentUser = users.find((item) => item.id === session?.userId) || null
  const addUser = (data) => setUsers((items) => [...items, { ...data, id: `u-${Date.now()}` }])
  const updateUser = (id, data) => setUsers((items) => items.map((item) => item.id === id ? { ...item, ...data } : item))
  return <AuthContext.Provider value={{ users, currentUser, session, login, register, logout, addUser, updateUser, setUsers }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
