import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthShell from './AuthShell'
export default function ForgotPasswordPage() { const [sent, setSent] = useState(false); return <AuthShell title="Lupa password?" subtitle="Masukkan email kamu untuk menerima instruksi simulasi."><form className="auth-form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}><label>Email<input required type="email" placeholder="nama@email.com" /></label><button className="primary-button full">Kirim instruksi</button>{sent && <div className="form-success">Instruksi simulasi telah dikirim. Tidak ada email eksternal yang digunakan.</div>}</form><p className="auth-switch"><Link to="/login">Kembali ke login</Link></p></AuthShell> }


