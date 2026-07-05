import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Wrench } from 'lucide-react'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { isFirebaseConfigured } from '../../services/db'

export default function Login() {
  const { signIn } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signIn(email, password)
      nav('/')
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-20">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-xl" />
          </div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg">
              <Wrench className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-white">ControlSV</h1>
            <p className="text-brand-100 text-sm mt-1">Control de mantenimiento vehicular</p>
          </div>
        </div>
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Correo electrónico" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus placeholder="admin@controlsv.sv" />
            <Input label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm px-3 py-2 rounded-lg">{error}</div>}
            <Button type="submit" className="w-full" loading={loading} disabled={loading}>Iniciar sesión</Button>
          </form>
          {!isFirebaseConfigured && (
            <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl text-xs text-amber-800 dark:text-amber-300">
              <p className="font-semibold mb-1">Modo prototipo (sin Firebase configurado)</p>
              <p>Cuentas de prueba precargadas:</p>
              <ul className="mt-1 space-y-0.5">
                <li>• <code>admin@controlsv.sv / admin123</code> (Súper Admin)</li>
                <li>• <code>admin@sol.com / sol123</code> (Admin Empresa "El Sol")</li>
                <li>• <code>mecanico@sol.com / mec123</code> (Mecánico)</li>
                <li>• <code>operador@sol.com / op123</code> (Operador)</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
