import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';
import { 
  Calendar, 
  FileText, 
  Clock, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Activity,
  Plus,
  MessageCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [nextAppointment, setNextAppointment] = useState<any>(null);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Substitua pelo seu número real (Ex: 5511988887777)
  const whatsappNumber = "5511998485171";
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=Olá! Gostaria de tirar uma dúvida sobre meu atendimento na Arca fisio.`;

  useEffect(() => {
    if (!user) return;

    // Fetch next appointment
    const appointmentsQuery = query(
      collection(db, 'appointments'),
      where('patientId', '==', user.uid),
      where('status', 'in', ['pending', 'confirmed']),
      orderBy('date', 'asc'),
      limit(1)
    );

    const unsubscribeAppts = onSnapshot(appointmentsQuery, (snapshot) => {
      if (!snapshot.empty) {
        setNextAppointment({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      } else {
        setNextAppointment(null);
      }
    });

    // Fetch recent reports
    const reportsQuery = query(
      collection(db, 'reports'),
      where('patientId', '==', user.uid),
      orderBy('date', 'desc'),
      limit(3)
    );

    const unsubscribeReports = onSnapshot(reportsQuery, (snapshot) => {
      setRecentReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubscribeAppts();
      unsubscribeReports();
    };
  }, [user]);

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
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Olá, {profile?.name?.split(' ')[0] || 'Paciente'}!</h1>
          <p className="text-slate-500 font-medium">Acompanhe seu tratamento e agendamentos.</p>
        </div>
        <Link 
          to="/appointments" 
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all group"
        >
          <Plus className="w-5 h-5" />
          Agendar Consulta
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Next Appointment Card */}
        <div className="lg:col-span-2 space-y-6">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-emerald-600" />
                Próxima Consulta
              </h2>
            </div>
            
            {nextAppointment ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
                
                <div className="relative flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex flex-col items-center justify-center w-24 h-24 bg-emerald-50 rounded-2xl text-emerald-700 shrink-0">
                    <span className="text-sm font-bold uppercase tracking-wider">
                      {format(nextAppointment.date.toDate(), 'MMM', { locale: ptBR })}
                    </span>
                    <span className="text-3xl font-black">
                      {format(nextAppointment.date.toDate(), 'dd')}
                    </span>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                        nextAppointment.status === 'confirmed' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      )}>
                        {nextAppointment.status === 'confirmed' ? 'Confirmada' : 'Pendente'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">Fisioterapia Geral</h3>
                    <div className="flex flex-wrap gap-4 text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        {format(nextAppointment.date.toDate(), "HH:mm 'h'", { locale: ptBR })}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Activity className="w-4 h-4" />
                        Arca fisio Matriz
                      </div>
                    </div>
                  </div>
                  
                  <Link 
                    to="/appointments" 
                    className="p-3 bg-slate-50 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-xl transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Link>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white p-8 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">Nenhuma consulta agendada</h3>
                <p className="text-slate-500 mb-6 max-w-xs">Você ainda não possui consultas para os próximos dias.</p>
                <Link 
                  to="/appointments" 
                  className="text-emerald-600 font-bold hover:underline flex items-center gap-1"
                >
                  Agendar agora <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </section>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">Sessões Realizadas</p>
                <p className="text-2xl font-bold text-slate-900">12</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">Evolução Geral</p>
                <p className="text-2xl font-bold text-slate-900">85%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Reports Sidebar */}
        <section className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-6 h-6 text-emerald-600" />
              Últimos Relatórios
            </h2>
            <Link to="/reports" className="text-sm font-bold text-emerald-600 hover:underline">Ver todos</Link>
          </div>
          
          <div className="space-y-4">
            {recentReports.length > 0 ? recentReports.map((report) => (
              <motion.div 
                key={report.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">Sessão de Fisioterapia</p>
                    <p className="text-xs text-slate-500 font-medium">
                      {format(report.date.toDate(), "dd 'de' MMMM", { locale: ptBR })}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 transition-colors" />
                </div>
              </motion.div>
            )) : (
              <div className="bg-slate-50 p-6 rounded-2xl text-center">
                <p className="text-slate-500 text-sm font-medium">Nenhum relatório disponível ainda.</p>
              </div>
            )}
          </div>
        </section>
        {/* Suporte WhatsApp Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-3xl shadow-xl shadow-emerald-200 text-white relative overflow-hidden group"
        >
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-md">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2">Dúvidas ou Suporte?</h3>
            <p className="text-emerald-50 text-sm mb-6 max-w-[200px]">Fale diretamente conosco pelo WhatsApp agora mesmo.</p>
            <a 
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-2xl font-bold text-sm hover:bg-emerald-50 transition-all shadow-lg"
            >
              Chamar no WhatsApp
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
          <MessageCircle className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10 rotate-12 group-hover:scale-110 transition-transform" />
        </motion.div>
      </div>

      {/* Floating WhatsApp Button for Mobile/Quick Access */}
      <a 
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-16 h-16 bg-[#25D366] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50 md:hidden"
      >
        <MessageCircle className="w-8 h-8 fill-current" />
      </a>
    </div>
  );
}
