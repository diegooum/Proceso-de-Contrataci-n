import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, Briefcase, CheckCircle, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from './api';

// Tipos auxiliares
type Vacante = { id: string; titulo: string; prioridad: string; estado: string; };

export default function DashboardStats({ vacantes }: { vacantes: Vacante[] }) {
  // 1. Obtener estadísticas reales del backend
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => (await api.get('/vacantes/stats/general')).data,
    initialData: { totalVacantes: 0, vacantesActivas: 0, totalCandidatos: 0, tiempoPromedio: '-' }
  });

  // 2. Datos para el gráfico (calculados desde las vacantes recibidas)
  const dataPrioridad = [
    { name: 'Baja', cantidad: vacantes.filter(v => v.prioridad === 'BAJA').length, color: '#10b981' }, // Verde
    { name: 'Media', cantidad: vacantes.filter(v => v.prioridad === 'MEDIA').length, color: '#f59e0b' }, // Amarillo
    { name: 'Alta', cantidad: vacantes.filter(v => v.prioridad === 'ALTA').length, color: '#ef4444' }, // Rojo
  ];

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 15 }}>
      <div style={{ padding: 12, borderRadius: 12, background: `${color}20`, color: color }}>
        <Icon size={24} />
      </div>
      <div>
        <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 500 }}>{title}</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: '#ededed' }}>{value}</div>
      </div>
    </div>
  );

  return (
    <div className="animate-enter">
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, color: 'white' }}>Resumen General</h2>
      
      {/* TARJETAS DE MÉTRICAS CON DATOS REALES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 30 }}>
        <StatCard title="Total Vacantes" value={stats.totalVacantes} icon={Briefcase} color="#3b82f6" />
        <StatCard title="Vacantes Activas" value={stats.vacantesActivas} icon={CheckCircle} color="#10b981" />
        <StatCard title="Candidatos Totales" value={stats.totalCandidatos} icon={Users} color="#8b5cf6" />
        <StatCard title="Tiempo Promedio" value={stats.tiempoPromedio} icon={Clock} color="#f59e0b" />
      </div>

      {/* GRÁFICO */}
      <div className="card" style={{ padding: 25 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: '#ededed' }}>Distribución por Prioridad</h3>
        <div style={{ height: 300, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dataPrioridad}>
              <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: 8, color: 'white' }}
                cursor={{ fill: '#262626' }}
              />
              <Bar dataKey="cantidad" radius={[4, 4, 0, 0]} barSize={50}>
                {dataPrioridad.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}