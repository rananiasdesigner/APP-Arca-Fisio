import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, orderBy, limit, onSnapshot, getDocs, Timestamp } from 'firebase/firestore';
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Activity,
  Plus,
  ChevronRight,
  UserCheck,
  UserPlus
} from 'lucide-react';
import { format, isToday, isTomorrow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    pendingAppointments: 0,
    todayAppointments: 0,
    totalReports: 0
  });
  const [recentAppointments, setRecentAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch stats
    const fetchStats = async () => {
      const patientsSnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'patient')));
      const pendingSnap = await getDocs(query(collection(db, 'appointments'), where('status', '==', 'pending')));
      const reportsSnap = await getDocs(collection(db, 'reports'));
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      
      const todaySnap = await getDocs(query(
        collection(db, 'appointments'),
        where('date', '>=', Timestamp.fromDate(today)),
        where('date', '<', Timestamp.fromDate(tomorrow))
      ));

      setStats({
        totalPatients: patientsSnap.size,
        pendingAppointments: pendingSnap.size,
        todayAppointments: todaySnap.size,
        totalReports: reportsSnap.size
      });
    };

    fetchStats();

    // Fetch recent appointments
    const q = query(
      collection(db, 'appointments'),
      orderBy('date', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const appts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Fetch patient names for each appointment
      const apptsWithNames = await Promise.all(appts.map(async (appt: any) => {
        const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', appt.patientId)));
        const patientName = userDoc.empty ? 'Paciente não encontrado' : userDoc.docs[0].data().name;
        return { ...appt, patientName };
      }));

      setRecentAppointments(apptsWithNames);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full"
      />
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Painel Administrativo</h1>
          <p className="text-slate-500 font-medium">Visão geral da clínica e atendimentos.</p>
        </div>
        <div className="flex gap-3">
          <Link 
            to="/admin/agenda" 
            className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl shadow-sm hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <Calendar className="w-5 h-5" />
            Ver Agenda
          </Link>
          <Link 
            to="/admin/patients" 
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Relatório
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Pacientes Ativos', value: stats.totalPatients, icon: Users, color: 'emerald' },
          { label: 'Agendamentos Hoje', value: stats.todayAppointments, icon: Calendar, color: 'blue' },
          { label: 'Pendentes', value: stats.pendingAppointments, icon: Clock, color: 'amber' },
          { label: 'Relatórios Totais', value: stats.totalReports, icon: Activity, color: 'purple' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all"
          >
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
              stat.color === 'emerald' ? "bg-emerald-50 text-emerald-600" :
              stat.color === 'blue' ? "bg-blue-50 text-blue-600" :
              stat.color === 'amber' ? "bg-amber-50 text-amber-600" :
              "bg-purple-50 text-purple-600"
            )}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">{stat.label}</p>
              <p className="text-3xl font-black text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-6 h-6 text-emerald-600" />
                Agendamentos Recentes
              </h2>
              <Link to="/admin/agenda" className="text-sm font-bold text-emerald-600 hover:underline">Ver todos</Link>
            </div>
            
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className="divide-y divide-slate-50">
                {recentAppointments.length > 0 ? recentAppointments.map((appt) => (
                  <div key={appt.id} className="p-6 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50 transition-colors group">
                    <div className="flex flex-col items-center justify-center w-16 h-16 bg-slate-50 rounded-2xl text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors shrink-0">
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {format(appt.date.toDate(), 'MMM', { locale: ptBR })}
                      </span>
                      <span className="text-xl font-black">
                        {format(appt.date.toDate(), 'dd')}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                          appt.status === 'confirmed' ? "bg-emerald-100 text-emerald-700" : 
                          appt.status === 'pending' ? "bg-amber-100 text-amber-700" :
                          appt.status === 'cancelled' ? "bg-red-100 text-red-700" :
                          "bg-slate-100 text-slate-700"
                        )}>
                          {appt.status}
                        </span>
                        <span className="text-slate-400 text-xs font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(appt.date.toDate(), "HH:mm 'h'", { locale: ptBR })}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 truncate">{appt.patientName}</h3>
                    </div>

                    <div className="flex gap-2">
                      <Link 
                        to={`/admin/patients?id=${appt.patientId}`}
                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                      >
                        <UserCheck className="w-5 h-5" />
                      </Link>
                      <ChevronRight className="w-5 h-5 text-slate-300 self-center" />
                    </div>
                  </div>
                )) : (
                  <div className="p-12 text-center">
                    <p className="text-slate-500 font-medium">Nenhum agendamento recente.</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Quick Actions Sidebar */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-600" />
            Ações Rápidas
          </h2>
          
          <div className="grid grid-cols-1 gap-4">
            <Link 
              to="/admin/patients" 
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group"
            >
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
                <UserPlus className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Gerenciar Pacientes</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Visualize histórico e crie relatórios de evolução.</p>
            </Link>

            <Link 
              to="/admin/agenda" 
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group"
            >
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Configurar Agenda</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Defina horários disponíveis para novos agendamentos.</p>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
