import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { clearTokens, getRefreshToken } from './authStorage';
import { toast } from 'sonner';
import KanbanBoard from './KanbanBoard';
import DashboardStats from './DashboardStats';
import { 
  LogOut, Plus, Search, Trash2, Edit3, 
  BarChart2, LayoutGrid, Globe, User, Briefcase, Calendar, Layout, Copy, Link // <-- Agregados Copy y Link
} from 'lucide-react';

// Tipos
type Prioridad = 'BAJA' | 'MEDIA' | 'ALTA';
type Vacante = {
  id: string; titulo: string; descripcion?: string | null;
  prioridad: Prioridad; fechaLimite?: string | null; userId?: string;
  estado: 'ABIERTA' | 'PAUSADA' | 'CERRADA';
};
type Me = { sub: string; email: string; role?: 'USER' | 'ADMIN'; };

// Badges de estado
const prioridadBadge: Record<Prioridad, { label: string, color: string, bg: string }> = {
  BAJA: { label: 'Baja', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
  MEDIA: { label: 'Media', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
  ALTA: { label: 'Alta', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
};

export default function App({ onLogout }: { onLogout: () => void }) {
  const qc = useQueryClient();
  const { data: me } = useQuery<Me>({ queryKey: ['me'], queryFn: async () => (await api.get('/auth/me')).data });
  const { data: vacantes, isLoading } = useQuery<Vacante[]>({ queryKey: ['vacantes'], queryFn: async () => (await api.get('/vacantes')).data, enabled: !!me });
  const { data: adminVacantes } = useQuery<Vacante[]>({ queryKey: ['vacantes-admin'], queryFn: async () => (await api.get('/vacantes/admin/all')).data, enabled: me?.role === 'ADMIN' });

  // Estados
  const [currentView, setCurrentView] = useState<'vacantes' | 'dashboard'>('vacantes');
  const [adminSource, setAdminSource] = useState<'global' | 'mine'>('global');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Formulario
  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<Prioridad>('MEDIA');
  const [fechaLimite, setFechaLimite] = useState('');
  const [editingVacante, setEditingVacante] = useState<Vacante | null>(null);
  const [selectedVacante, setSelectedVacante] = useState<Vacante | null>(null);

  // Lógica de Datos
  let rawData: Vacante[] = [];
  if (me?.role === 'ADMIN') {
    rawData = adminSource === 'global' ? (adminVacantes ?? []) : (vacantes ?? []);
  } else {
    rawData = vacantes ?? [];
  }

  const filteredData = rawData.filter(v => 
    v.titulo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const createOrUpdate = useMutation({
    mutationFn: async () => {
      const payload = { titulo, descripcion: descripcion || undefined, prioridad, fechaLimite: fechaLimite || undefined };
      if (editingVacante) return api.patch(`/vacantes/${editingVacante.id}`, payload);
      return api.post('/vacantes', payload);
    },
    onSuccess: () => {
      resetForm(); setShowForm(false);
      qc.invalidateQueries({ queryKey: ['vacantes'] });
      qc.invalidateQueries({ queryKey: ['vacantes-admin'] });
      toast.success(editingVacante ? 'Vacante actualizada' : 'Vacante publicada');
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => api.delete(`/vacantes/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vacantes'] });
      qc.invalidateQueries({ queryKey: ['vacantes-admin'] });
      toast.success('Vacante eliminada');
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta vacante?')) remove.mutate(id);
  };

  // --- NUEVA FUNCIÓN: COPIAR LINK PÚBLICO ---
  const handleCopyLink = (vacanteId: string) => {
    // Construimos la URL completa usando el origen actual (ej: http://localhost:5173)
    const link = `${window.location.origin}/postular?vacanteId=${vacanteId}`;
    
    // Copiamos al portapapeles
    navigator.clipboard.writeText(link).then(() => {
      toast.success('Link de postulación copiado', {
        description: 'Compártelo con los candidatos.'
      });
    }).catch(() => {
      toast.error('Error al copiar link');
    });
  };

  const handleEdit = (v: Vacante) => {
    setEditingVacante(v); setTitulo(v.titulo); setDescripcion(v.descripcion ?? ''); setPrioridad(v.prioridad); setFechaLimite(v.fechaLimite ? v.fechaLimite.slice(0, 10) : '');
    setShowForm(true);
  };

  const resetForm = () => {
    setEditingVacante(null); setTitulo(''); setDescripcion(''); setPrioridad('MEDIA'); setFechaLimite('');
  };

  const handleLogoutClick = async () => {
    try { const rt = getRefreshToken(); await api.post('/auth/logout', { refresh_token: rt ?? '' }); } 
    finally { clearTokens(); onLogout(); toast.info('Sesión cerrada'); }
  };

  if (isLoading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>Cargando...</div>;

  if (selectedVacante) {
    return <KanbanBoard vacanteId={selectedVacante.id} titulo={selectedVacante.titulo} onClose={() => setSelectedVacante(null)} />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#09090b' }}>
      {/* SIDEBAR */}
      <aside style={{ width: 260, borderRight: '1px solid #27272a', padding: 24, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40, paddingLeft: 8 }}>
          <div style={{ width: 32, height: 32, background: '#2563eb', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={18} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'white' }}>Nexo ATS</span>
        </div>

        <nav style={{ flex: 1 }}>
          <div style={{ color: '#52525b', fontSize: 12, fontWeight: 600, marginBottom: 12, paddingLeft: 10 }}>GENERAL</div>
          <button className={`btn ${currentView === 'vacantes' ? 'btn-secondary' : 'btn-ghost'}`} style={{ width: '100%', justifyContent: 'flex-start', background: currentView === 'vacantes' ? '#27272a' : 'transparent', color: currentView === 'vacantes' ? 'white' : '#a1a1aa', marginBottom: 4 }} onClick={() => setCurrentView('vacantes')}>
            <LayoutGrid size={18} /> Gestión Vacantes
          </button>
          <button className={`btn ${currentView === 'dashboard' ? 'btn-secondary' : 'btn-ghost'}`} style={{ width: '100%', justifyContent: 'flex-start', background: currentView === 'dashboard' ? '#27272a' : 'transparent', color: currentView === 'dashboard' ? 'white' : '#a1a1aa' }} onClick={() => setCurrentView('dashboard')}>
            <BarChart2 size={18} /> Analíticas
          </button>
          
          {me?.role === 'ADMIN' && (
            <div style={{ marginTop: 24 }}>
              <div style={{ color: '#52525b', fontSize: 12, fontWeight: 600, marginBottom: 12, paddingLeft: 10 }}>ADMINISTRACIÓN</div>
              <button className={`btn`} style={{ width: '100%', justifyContent: 'flex-start', background: adminSource === 'global' ? '#2563eb' : 'transparent', color: adminSource === 'global' ? 'white' : '#a1a1aa', marginBottom: 4 }} onClick={() => { setCurrentView('vacantes'); setAdminSource('global'); }}>
                <Globe size={18} /> Vista Global
              </button>
              <button className={`btn`} style={{ width: '100%', justifyContent: 'flex-start', background: adminSource === 'mine' ? '#27272a' : 'transparent', color: adminSource === 'mine' ? 'white' : '#a1a1aa' }} onClick={() => { setCurrentView('vacantes'); setAdminSource('mine'); }}>
                <User size={18} /> Mis Vacantes
              </button>
            </div>
          )}
        </nav>

        <div style={{ borderTop: '1px solid #27272a', paddingTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 32, height: 32, background: '#27272a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: 'white' }}>
              {me?.email[0].toUpperCase()}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: 13, color: 'white', fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{me?.email}</div>
              <div style={{ fontSize: 11, color: '#71717a' }}>{me?.role}</div>
            </div>
          </div>
          <button onClick={handleLogoutClick} className="btn btn-outline" style={{ width: '100%', fontSize: 13 }}>
            <LogOut size={14} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main style={{ flex: 1, padding: '32px 48px', overflowY: 'auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 600, color: 'white', margin: 0 }}>
              {currentView === 'dashboard' ? 'Analíticas' : (adminSource === 'global' && me?.role === 'ADMIN' ? 'Administración Global' : 'Mis Vacantes')}
            </h1>
            <p style={{ color: '#a1a1aa', fontSize: 14, marginTop: 4 }}>
              {currentView === 'dashboard' ? 'Métricas de rendimiento del proceso de selección.' : 'Gestiona tus procesos de selección y candidatos.'}
            </p>
          </div>
          
          {currentView === 'vacantes' && (
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 300 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: '#737373' }} />
                <input 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="      Buscar vacante..." 
                  style={{ width: '100%', padding: '10px 10px 10px 10px', borderRadius: 8, background: '#18181b', border: '1px solid #27272a', color: 'white' }}
                />
              </div>
              <button 
                onClick={() => { resetForm(); setShowForm(true); }} 
                className="btn btn-primary" 
                style={{ 
                  background: '#2563eb', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 6,                 
                  padding: '8px 16px',    
                  borderRadius: 8, 
                  border: 'none', 
                  color: 'white', 
                  fontWeight: 600, 
                  fontSize: 14,           
                  cursor: 'pointer' 
                }}
              >
                <Plus size={16} />
                 Nueva Vacante
              </button>
            </div>
          )}
        </header>

        {currentView === 'dashboard' ? (
          <DashboardStats vacantes={rawData} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 30 }}>
            {filteredData.map(v => (
              <div key={v.id} className="card animate-enter" style={{ padding: 24, display: 'flex', flexDirection: 'column', height: '100%', background: '#18181b', border: '1px solid #27272a', borderRadius: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span style={{ 
                    padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, 
                    background: prioridadBadge[v.prioridad].bg, color: prioridadBadge[v.prioridad].color 
                  }}>
                    {prioridadBadge[v.prioridad].label}
                  </span>
                  
                  <div style={{ display: 'flex', gap: 6 }}>
                    {/* BOTÓN NUEVO: COPIAR LINK PÚBLICO */}
                    <button 
                      onClick={() => handleCopyLink(v.id)} 
                      className="btn-ghost" 
                      style={{ padding: 6, height: 'auto', color: '#60a5fa', opacity: 0.8 }}
                      title="Copiar Link de Postulación"
                    >
                      <Link size={16} />
                    </button>

                    <button onClick={() => handleDelete(v.id)} className="btn-ghost" style={{ padding: 6, height: 'auto', color: '#ef4444', opacity: 0.7 }} title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 8 }}>{v.titulo}</h3>
                <p style={{ fontSize: 14, color: '#a1a1aa', flex: 1, marginBottom: 20, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {v.descripcion || 'Sin descripción disponible.'}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16, borderTop: '1px solid #27272a', paddingTop: 16, marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#71717a' }}>
                    <Calendar size={14} /> <span>{v.fechaLimite ? new Date(v.fechaLimite).toLocaleDateString() : 'Sin fecha'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleEdit(v)} className="btn btn-outline" style={{ flex: 1, borderColor: '#3f3f46', color: '#e4e4e7', background: 'transparent', border: '1px solid #3f3f46', borderRadius: 8, padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Edit3 size={14}/> Editar
                  </button>
                  <button onClick={() => setSelectedVacante(v)} className="btn btn-primary" style={{ flex: 1, background: '#2563eb', border: 'none', borderRadius: 8, padding: '8px', color: 'white', fontWeight: 600, cursor: 'pointer' }}>
                    Gestionar
                  </button>
                </div>
              </div>
            ))}
            
            {filteredData.length === 0 && (
              <div style={{ textAlign: 'center', padding: 80, border: '1px dashed #27272a', borderRadius: 12, marginTop: 20, gridColumn: '1/-1' }}>
                <div style={{ width: 48, height: 48, background: '#18181b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#52525b' }}>
                  <Briefcase size={20} />
                </div>
                <h3 style={{ color: 'white', fontSize: 16, fontWeight: 500 }}>No hay vacantes</h3>
                <p style={{ color: '#71717a', fontSize: 14 }}>Comienza creando una nueva oportunidad laboral.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL FORMULARIO */}
      {showForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card animate-slide-up" style={{ 
            width: 550, 
            padding: 40, 
            background: '#18181b', 
            border: '1px solid #27272a', 
            borderRadius: 20, 
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)' 
          }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: 'white', marginBottom: 24, textAlign: 'center' }}>
              {editingVacante ? 'Editar Vacante' : 'Crear Nueva Vacante'}
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); if(titulo.trim()) createOrUpdate.mutate(); }}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Título del Puesto</label>
                <input required value={titulo} onChange={e => setTitulo(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: '#09090b', border: '1px solid #334155', color: 'white', fontSize: 15, outline: 'none' }} placeholder="Ej. Senior Product Designer" />
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Descripción</label>
                <textarea required rows={4} value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Responsabilidades y requisitos..." style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: '#09090b', border: '1px solid #334155', color: 'white', fontSize: 15, outline: 'none', resize: 'none' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 30 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Prioridad</label>
                  <select value={prioridad} onChange={e => setPrioridad(e.target.value as Prioridad)} style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: '#09090b', border: '1px solid #334155', color: 'white', fontSize: 15, outline: 'none', cursor: 'pointer' }}>
                    <option value="BAJA">🟢 Baja</option>
                    <option value="MEDIA">🟡 Media</option>
                    <option value="ALTA">🔴 Alta</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fecha Límite</label>
                  <input type="date" value={fechaLimite} onChange={e => setFechaLimite(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: '#09090b', border: '1px solid #334155', color: 'white', fontSize: 15, outline: 'none', cursor: 'pointer' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 15, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ padding: '12px 24px', borderRadius: 10, border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontWeight: 600 }}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={createOrUpdate.isPending} style={{ padding: '12px 24px', borderRadius: 10, border: 'none', background: '#2563eb', color: 'white', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)' }}>
                  {createOrUpdate.isPending ? 'Guardando...' : 'Guardar Vacante'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}