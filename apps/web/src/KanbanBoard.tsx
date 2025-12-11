import React, { useState } from 'react';
import { DndContext, DragOverlay, useDraggable, useDroppable, DragEndEvent } from '@dnd-kit/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { toast } from 'sonner';
import { X, User, Mail, FileText, Linkedin, Calendar, Phone, Eye } from 'lucide-react'; // Agregamos Eye

// --- TIPOS CORREGIDOS ---
type EstadoPostulacion = 'NUEVO' | 'REVISION' | 'ENTREVISTA' | 'CONTRATADO' | 'DESCARTADO';

type Postulante = { 
  id: string; 
  nombre: string; 
  email: string; 
  telefono?: string; 
  linkedin?: string; 
  cvUrl?: string; 
};

type Postulacion = { 
  id: string; 
  estado: EstadoPostulacion; 
  postulante: Postulante; 
  fecha: string; // <-- AHORA SÍ EXISTE
};

const columnas: EstadoPostulacion[] = ['NUEVO', 'REVISION', 'ENTREVISTA', 'CONTRATADO', 'DESCARTADO'];
const estadoLabels: Record<EstadoPostulacion, string> = {
  NUEVO: 'Nuevos', REVISION: 'En Revisión', ENTREVISTA: 'Entrevista', CONTRATADO: 'Contratados', DESCARTADO: 'Descartados'
};
const colColors: Record<EstadoPostulacion, string> = {
  NUEVO: '#6366f1', REVISION: '#eab308', ENTREVISTA: '#f97316', CONTRATADO: '#22c55e', DESCARTADO: '#ef4444'
};

// COMPONENTE TARJETA (Draggable)
const Tarjeta = ({ p, onClick }: { p: Postulacion; onClick: () => void }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: p.id, data: p });
  
  // Usamos style estándar de React, no 'css'
  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 10, 
    cursor: 'grab', 
    border: '1px solid rgba(255,255,255,0.05)', 
    background: isDragging ? 'rgba(99, 102, 241, 0.3)' : undefined, // Tu efecto glass original
    opacity: isDragging ? 0.8 : 1, 
    touchAction: 'none',
    position: 'relative' // Para el botón absoluto
  };

  return (
    <div
      ref={setNodeRef} 
      style={style} // <-- CAMBIO IMPORTANTE: style, no css
      {...listeners} 
      {...attributes} 
      className="glass-panel"
    >
      <div style={{ paddingRight: 30 }}>
        <div style={{ fontWeight: 600, color: 'white', marginBottom: 4 }}>{p.postulante.nombre}</div>
        <div style={{ fontSize: 12, color: '#94a3b8' }}>{p.postulante.email}</div>
      </div>

      {/* BOTÓN PARA VER DETALLES (OJITO) */}
      <button 
        onClick={(e) => {
          e.stopPropagation(); // Evita arrastrar al hacer clic
          onClick();
        }}
        onPointerDown={(e) => e.stopPropagation()} // Clave para dnd-kit
        style={{
          position: 'absolute', top: 10, right: 10,
          background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 6,
          padding: 6, cursor: 'pointer', color: '#cbd5e1', display: 'flex'
        }}
        title="Ver detalles"
      >
        <Eye size={16} />
      </button>
    </div>
  );
};

// COMPONENTE COLUMNA (Droppable)
const Columna = ({ estado, postulaciones, onCardClick }: { estado: EstadoPostulacion, postulaciones: Postulacion[], onCardClick: (p: Postulacion) => void }) => {
  const { setNodeRef } = useDroppable({ id: estado });
  return (
    <div ref={setNodeRef} style={{ minWidth: 280, width: 280, background: 'rgba(15, 23, 42, 0.4)', borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: '#cbd5e1', marginBottom: 12, paddingLeft: 8, borderLeft: `3px solid ${colColors[estado]}`, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
        {estadoLabels[estado]}
        <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: 6, fontSize: 11 }}>{postulaciones.length}</span>
      </h3>
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 100 }}>
        {postulaciones.map(p => <Tarjeta key={p.id} p={p} onClick={() => onCardClick(p)} />)}
      </div>
    </div>
  );
};

// COMPONENTE PRINCIPAL KANBAN
export default function KanbanBoard({ vacanteId, titulo, onClose }: { vacanteId: string, titulo: string, onClose: () => void }) {
  const qc = useQueryClient();
  const [localData, setLocalData] = useState<Postulacion[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedP, setSelectedP] = useState<Postulacion | null>(null); // Estado para el modal

  // Cargar datos
  React.useEffect(() => {
    api.get(`/postulantes/vacante/${vacanteId}`).then(res => setLocalData(res.data));
  }, [vacanteId]);

  const moveMutation = useMutation({
    mutationFn: async ({ id, estado }: { id: string, estado: EstadoPostulacion }) =>
      api.patch(`/postulantes/${id}/estado`, { estado }),
    onSuccess: () => toast.success('Estado actualizado correctamente')
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const nuevoEstado = over.id as EstadoPostulacion;
      setLocalData(prev => prev.map(p => p.id === active.id ? { ...p, estado: nuevoEstado } : p));
      moveMutation.mutate({ id: active.id as string, estado: nuevoEstado });
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header className="glass-panel animate-slide-up" style={{ padding: '15px 25px', borderRadius: 16, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X /></button>
          <div>
            <h1 style={{ fontSize: 18, margin: 0, fontWeight: 700 }}>Tablero de Candidatos</h1>
            <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>Vacante: <span style={{ color: 'white' }}>{titulo}</span></p>
          </div>
        </div>
      </header>

      {/* ÁREA DEL KANBAN */}
      <DndContext onDragStart={(e) => setActiveId(e.active.id as string)} onDragEnd={handleDragEnd}>
        <div style={{ display: 'flex', gap: 15, overflowX: 'auto', flex: 1, paddingBottom: 10 }}>
          {columnas.map(col => (
            <Columna key={col} estado={col} postulaciones={localData.filter(p => p.estado === col)} onCardClick={setSelectedP} />
          ))}
        </div>
        <DragOverlay>
          {activeId ? <div className="glass-panel" style={{ padding: 15, borderRadius: 12, border: '1px solid #6366f1', background: '#1e293b' }}>Moviendo...</div> : null}
        </DragOverlay>
      </DndContext>

      {/* MODAL DE DETALLE DEL CANDIDATO (Restaurado) */}
      {selectedP && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel animate-slide-up" style={{ width: 500, padding: 30, borderRadius: 24, position: 'relative', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }}>
            <button onClick={() => setSelectedP(null)} style={{ position: 'absolute', top: 20, right: 20, background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X /></button>
            
            <div style={{ textAlign: 'center', marginBottom: 25 }}>
              <div style={{ width: 80, height: 80, background: '#334155', borderRadius: '50%', margin: '0 auto 15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={40} color="#cbd5e1"/></div>
              <h2 style={{ fontSize: 24, margin: '0 0 5px', color: 'white' }}>{selectedP.postulante.nombre}</h2>
              <span style={{ background: colColors[selectedP.estado], color: 'black', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{estadoLabels[selectedP.estado]}</span>
            </div>

            <div style={{ display: 'grid', gap: 15 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#cbd5e1' }}><Mail size={18} color="#6366f1"/> {selectedP.postulante.email}</div>
              {selectedP.postulante.telefono && <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#cbd5e1' }}><Phone size={18} color="#6366f1"/> {selectedP.postulante.telefono}</div>}
              {selectedP.postulante.linkedin && <a href={selectedP.postulante.linkedin} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#60a5fa', textDecoration: 'none' }}><Linkedin size={18}/> Perfil de LinkedIn</a>}
              {selectedP.postulante.cvUrl && <a href={selectedP.postulante.cvUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#f472b6', textDecoration: 'none' }}><FileText size={18}/> Ver Curriculum Vitae</a>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94a3b8', fontSize: 13, marginTop: 10 }}>
                <Calendar size={16}/> Postulado el: {new Date(selectedP.fecha).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}