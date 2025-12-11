import React, { useState, useEffect } from 'react';
import { api } from './api';

export default function Postular() {
  // Obtenemos el ID de la vacante desde la URL (ej: localhost:5173/postular?vacanteId=xyz)
  const params = new URLSearchParams(window.location.search);
  const vacanteId = params.get('vacanteId');

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  // Efecto para verificar si el link es válido
  useEffect(() => {
    if (!vacanteId) {
      setStatus('error');
      setMsg('Enlace de vacante no válido. Por favor verifica la URL.');
    }
  }, [vacanteId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacanteId) return;

    setStatus('loading');
    try {
      // Endpoint público que creamos en el backend
      await api.post('/postulantes', {
        nombre,
        email,
        telefono,
        linkedin,
        cvUrl,
        vacanteId
      });
      setStatus('success');
    } catch (error: any) {
      setStatus('error');
      // Manejo de error si ya postuló
      if (error.response?.status === 409) {
        setMsg('Ya has enviado una postulación para esta vacante anteriormente.');
      } else {
        setMsg('Ocurrió un error al enviar tu postulación. Intenta nuevamente.');
      }
    }
  };

  if (status === 'success') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', padding: 20 }}>
        <div className="glass-panel animate-slide-up" style={{ padding: 40, borderRadius: 24, textAlign: 'center', maxWidth: 500 }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>🎉</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 10, background: 'linear-gradient(to right, #4ade80, #22c55e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>¡Postulación Enviada!</h1>
          <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>
            Hemos recibido tus datos correctamente. Nuestro equipo de reclutamiento revisará tu perfil y te contactará si avanzas a la siguiente etapa.
          </p>
          <div style={{ marginTop: 30 }}>
            <button onClick={() => window.close()} style={{ padding: '10px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'white', cursor: 'pointer' }}>
              Cerrar pestaña
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', padding: 20, backgroundImage: 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent 40%)' }}>
      <div className="glass-panel animate-slide-up" style={{ width: '100%', maxWidth: 600, padding: 40, borderRadius: 24, position: 'relative' }}>
        
        <header style={{ marginBottom: 30, textAlign: 'center' }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 10px 0' }}>Formulario de Postulación</h1>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>Completa tus datos para aplicar a la vacante.</p>
        </header>

        {status === 'error' && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: 15, borderRadius: 12, marginBottom: 20, textAlign: 'center', fontSize: 14 }}>
            ⚠️ {msg || 'Error desconocido'}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: vacanteId && status !== 'error' ? 'block' : 'none' }}>
          <div style={{ display: 'grid', gap: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>NOMBRE COMPLETO</label>
              <input required value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej. Ana García" style={{ width: '100%', padding: 14, borderRadius: 12 }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>CORREO</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ana@email.com" style={{ width: '100%', padding: 14, borderRadius: 12 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>TELÉFONO</label>
                <input required type="tel" value={telefono} onChange={e => setTelefono(e.target.value)} placeholder="+56 9..." style={{ width: '100%', padding: 14, borderRadius: 12 }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>LINKEDIN (URL)</label>
              <input type="url" value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/..." style={{ width: '100%', padding: 14, borderRadius: 12 }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>LINK CV (PDF/Drive)</label>
              <input type="url" value={cvUrl} onChange={e => setCvUrl(e.target.value)} placeholder="https://drive.google.com/..." style={{ width: '100%', padding: 14, borderRadius: 12 }} />
            </div>

            <button 
              type="submit" 
              className="btn-primary"
              disabled={status === 'loading'}
              style={{ width: '100%', padding: 16, borderRadius: 12, border: 'none', color: 'white', fontWeight: 600, fontSize: 16, marginTop: 10, cursor: 'pointer' }}
            >
              {status === 'loading' ? 'Enviando...' : '🚀 Enviar Postulación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}