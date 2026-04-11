import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  Timestamp,
  updateDoc,
  doc,
  deleteDoc,
  getDocs
} from 'firebase/firestore';
import { 
  Calendar, 
  Clock, 
  ChevronRight, 
  Plus, 
  X, 
  CheckCircle2, 
  AlertCircle,
  CalendarDays,
  Trash2,
  MoreVertical,
  ChevronLeft
} from 'lucide-react';
import { format, addDays, startOfDay, isSameDay, addHours, setHours, setMinutes, isBefore } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyTimes, setBusyTimes] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'appointments'),
      where('patientId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch busy times for the selected date
  useEffect(() => {
    const start = startOfDay(selectedDate);
    const end = addDays(start, 1);

    const q = query(
      collection(db, 'appointments'),
      where('date', '>=', Timestamp.fromDate(start)),
      where('date', '<', Timestamp.fromDate(end)),
      where('status', 'in', ['pending', 'confirmed'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const times = snapshot.docs.map(doc => {
        const date = doc.data().date.toDate();
        return format(date, 'HH:mm');
      });
      setBusyTimes(times);
    });

    return () => unsubscribe();
  }, [selectedDate]);

  const handleSchedule = async () => {
    if (!user || !selectedTime) return;

    setSubmitting(true);
    try {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const appointmentDate = setMinutes(setHours(selectedDate, hours), minutes);

      // Final check for double booking
      const q = query(
        collection(db, 'appointments'),
        where('date', '==', Timestamp.fromDate(appointmentDate)),
        where('status', 'in', ['pending', 'confirmed'])
      );
      const checkSnap = await getDocs(q);
      
      if (!checkSnap.empty) {
        alert("Desculpe, este horário acabou de ser preenchido. Por favor, escolha outro.");
        setSubmitting(false);
        return;
      }

      await addDoc(collection(db, 'appointments'), {
        patientId: user.uid,
        date: Timestamp.fromDate(appointmentDate),
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setIsModalOpen(false);
      setSelectedTime(null);
    } catch (error) {
      console.error("Error scheduling appointment:", error);
      alert("Erro ao agendar consulta. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja cancelar esta consulta?")) return;
    try {
      await updateDoc(doc(db, 'appointments', id), {
        status: 'cancelled'
      });
    } catch (error) {
      console.error("Error cancelling appointment:", error);
    }
  };

  const availableTimes = [
    '08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  const next7Days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Minhas Consultas</h1>
          <p className="text-slate-500 font-medium">Gerencie seus agendamentos e histórico.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all group"
        >
          <Plus className="w-5 h-5" />
          Novo Agendamento
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {appointments.length > 0 ? appointments.map((appt) => (
          <motion.div 
            key={appt.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center gap-6 group"
          >
            <div className="flex flex-col items-center justify-center w-20 h-20 bg-slate-50 rounded-2xl text-slate-600 shrink-0 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
              <span className="text-xs font-bold uppercase tracking-wider">
                {format(appt.date.toDate(), 'MMM', { locale: ptBR })}
              </span>
              <span className="text-2xl font-black">
                {format(appt.date.toDate(), 'dd')}
              </span>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                  appt.status === 'confirmed' ? "bg-emerald-100 text-emerald-700" : 
                  appt.status === 'pending' ? "bg-amber-100 text-amber-700" :
                  appt.status === 'cancelled' ? "bg-red-100 text-red-700" :
                  "bg-slate-100 text-slate-700"
                )}>
                  {appt.status === 'confirmed' ? 'Confirmada' : 
                   appt.status === 'pending' ? 'Pendente' :
                   appt.status === 'cancelled' ? 'Cancelada' : 'Concluída'}
                </span>
                <span className="text-slate-400 text-sm font-medium flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {format(appt.date.toDate(), "HH:mm 'h'", { locale: ptBR })}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Sessão de Fisioterapia</h3>
              <p className="text-slate-500 text-sm font-medium">Arca fisio Matriz • Profissional: Drª Evelyn Carvalho</p>
            </div>

            {appt.status === 'pending' && (
              <button 
                onClick={() => handleCancel(appt.id)}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl font-bold text-sm transition-colors flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancelar
              </button>
            )}
          </motion.div>
        )) : (
          <div className="bg-white p-12 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <CalendarDays className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Sem histórico de consultas</h3>
            <p className="text-slate-500 mb-8 max-w-sm">Você ainda não realizou nenhum agendamento na Arca fisio.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200"
            >
              Agendar minha primeira consulta
            </button>
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-xl bg-white rounded-3xl shadow-2xl z-[110] overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b flex items-center justify-between bg-white sticky top-0 z-10">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Novo Agendamento</h2>
                  <p className="text-slate-500 text-sm font-medium">Escolha a melhor data e horário</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Date Selection */}
                <section>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Selecione a Data</h3>
                  <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                    {next7Days.map((date) => (
                      <button
                        key={date.toISOString()}
                        onClick={() => setSelectedDate(date)}
                        className={cn(
                          "flex flex-col items-center justify-center min-w-[70px] h-24 rounded-2xl border-2 transition-all",
                          isSameDay(selectedDate, date) 
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200" 
                            : "bg-white border-slate-100 text-slate-600 hover:border-emerald-200"
                        )}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                          {format(date, 'EEE', { locale: ptBR })}
                        </span>
                        <span className="text-2xl font-black">
                          {format(date, 'dd')}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Time Selection */}
                <section>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Horários Disponíveis</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {availableTimes.map((time) => {
                      const isBusy = busyTimes.includes(time);
                      return (
                        <button
                          key={time}
                          disabled={isBusy}
                          onClick={() => setSelectedTime(time)}
                          className={cn(
                            "py-3 rounded-xl font-bold text-sm border-2 transition-all relative",
                            selectedTime === time 
                              ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-100" 
                              : isBusy 
                                ? "bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed opacity-60"
                                : "bg-slate-50 border-transparent text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                          )}
                        >
                          {time}
                          {isBusy && (
                            <span className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1 rounded-full border border-white shadow-sm">
                              <X className="w-3 h-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="p-6 border-t bg-slate-50 flex items-center justify-between gap-4">
                <div className="hidden sm:block">
                  {selectedTime && (
                    <p className="text-sm font-medium text-slate-600">
                      Agendado para: <span className="font-bold text-emerald-700">{format(selectedDate, "dd/MM")} às {selectedTime}</span>
                    </p>
                  )}
                </div>
                <button 
                  disabled={!selectedTime || submitting}
                  onClick={handleSchedule}
                  className="flex-1 sm:flex-none px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Agendando...' : 'Confirmar Agendamento'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
