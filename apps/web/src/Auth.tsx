import React, { useState } from 'react';
import { api } from './api';
import { setTokens } from './authStorage';
import { Building2, ArrowRight, Loader2 } from 'lucide-react';

export default function Auth({ onLogged }: { onLogged: () => void }) {
  const [email, setEmail] = useState('prueba.refresh@mail.com');
  const [password, setPassword] = useState('12345678');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const url = mode === 'login' ? '/auth/login' : '/auth/signup';
      const { data } = await api.post(url, { email, password });
      setTokens(data.access_token, data.refresh_token);
      onLogged();
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      
      {/* SECCIÓN IZQUIERDA: IMAGEN/ARTE */}
      <div style={{ 
        background: 'linear-gradient(135deg, #000000 0%, #171717 100%)', 
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 60,
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Decoración de fondo */}
        <div style={{
          position: 'absolute', top: '20%', left: '20%', width: '60%', height: '60%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)', animation: 'pulse 4s infinite ease-in-out'
        }} />
        
        <div style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 40, height: 40, background: 'white', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={20} color="black" />
            </div>
            <span style={{ fontSize: 20, fontWeight: 700, color: 'white' }}>Fluxo</span>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 10 }}>
          <h1 style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.1, color: 'white', marginBottom: 20 }}>
            Donde el talento fluye.<br />
          </h1>
          <p style={{ fontSize: 16, color: '#a1a1aa', maxWidth: 400 }}>
            Para que las empresas puedan enfocarse en lo que realmente importa: encontrar el talento adecuado en el menor tiempo posible.
          </p>
        </div>
      </div>

      {/* SECCIÓN DERECHA: FORMULARIO */}
      <div style={{ background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div className="animate-enter" style={{ width: '100%', maxWidth: 400 }}>
          
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 600, color: 'white', marginBottom: 8 }}>
              {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </h2>
            <p style={{ color: '#737373' }}>Ingresa tus datos para continuar.</p>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ marginBottom: 8, display: 'block' }}>Email Corporativo</label>
              <input 
                className="input-field" 
                required type="email" 
                value={email} onChange={e => setEmail(e.target.value)} 
                placeholder="nombre@empresa.com" 
                style={{ height: 48 }}
              />
            </div>

            <div>
              <label style={{ marginBottom: 8, display: 'block' }}>Contraseña</label>
              <input 
                className="input-field" 
                required type="password" 
                value={password} onChange={e => setPassword(e.target.value)} 
                placeholder="••••••••" 
                style={{ height: 48 }}
              />
            </div>

            {err && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#f87171', padding: 12, borderRadius: 8, fontSize: 13 }}>
                {err}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ height: 48, fontSize: 15 }} disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : (mode === 'login' ? 'Entrar a la plataforma' : 'Registrarse')}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div style={{ marginTop: 32, textAlign: 'center', paddingTop: 32, borderTop: '1px solid #262626' }}>
            <p style={{ color: '#737373', fontSize: 14, marginBottom: 12 }}>
              {mode === 'login' ? '¿Aún no tienes acceso?' : '¿Ya tienes una cuenta?'}
            </p>
            <button 
              type="button" 
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(null); }}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              {mode === 'login' ? 'Solicitar cuenta nueva' : 'Ir al inicio de sesión'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}