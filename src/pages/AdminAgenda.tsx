import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc, 
  Timestamp,
  getDocs,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Plus,
  ChevronLeft, 
  ChevronRight,
  User,
  Phone,
  Mail,
  MoreVertical,
  Check,
  X,
  Activity
} from 'lucide-react';
import { format, addDays, subDays, startOfDay, endOfDay, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function AdminAgenda() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [patientsMap, setPatientsMap] = useState<Record<string, any>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allPatients, setAllPatients] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedTime, setSelectedTime] = useState('08:00');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPatients = async () => {
      const q = query(collection(db, 'users'), where('role', '==', 'patient'), orderBy('name', 'asc'));
      const snap = await getDocs(q);
      setAllPatients(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchPatients();
  }, []);

  useEffect(() => {
    const start = startOfDay(selectedDate);
    const end = endOfDay(selectedDate);

    const q = query(
      collection(db, 'appointments'),
      where('date', '>=', Timestamp.fromDate(start)),
      where('date', '<=', Timestamp.fromDate(end)),
      orderBy('date', 'asc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const appts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      
      // Fetch missing patient data
      const newPatientsMap = { ...patientsMap };
      for (const appt of appts) {
        if (!newPatientsMap[appt.patientId]) {
          const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', appt.patientId)));
          if (!userDoc.empty) {
            newPatientsMap[appt.patientId] = userDoc.docs[0].data();
          }
        }
      }
      
      setPatientsMap(newPatientsMap);
      setAppointments(appts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedDate]);

  const handleManualSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !selectedTime) return;

    setSubmitting(true);
    try {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const appointmentDate = new Date(selectedDate);
      appointmentDate.setHours(hours, minutes, 0, 0);

      // Check for double booking
      const q = query(
        collection(db, 'appointments'),
        where('date', '==', Timestamp.fromDate(appointmentDate)),
        where('status', 'in', ['pending', 'confirmed'])
      );
      const checkSnap = await getDocs(q);
      
      if (!checkSnap.empty) {
        alert("Este horário já possui um agendamento.");
        setSubmitting(false);
        return;
      }

      await addDoc(collection(db, 'appointments'), {
        patientId: selectedPatientId,
        date: Timestamp.fromDate(appointmentDate),
        status: 'confirmed', // Admin appointments are auto-confirmed
        createdAt: serverTimestamp(),
        source: 'whatsapp' // Tagging the source
      });

      setIsModalOpen(false);
      setSelectedPatientId('');
    } catch (error) {
      console.error("Error creating manual appointment:", error);
      alert("Erro ao criar agendamento.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status });
    } catch (error) {
      console.error("Error updating appointment status:", error);
    }
  };

  const nextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const prevDay = () => setSelectedDate(subDays(selectedDate, 1));
  const goToToday = () => setSelectedDate(new Date());

  const availableTimes = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'
  ];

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Agenda da Clínica</h1>
          <p className="text-slate-500 font-medium">Gerencie os atendimentos do dia.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Agendamento
          </button>

          <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
            <button 
              onClick={prevDay}
              className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-emerald-600 transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="px-4 text-center min-w-[180px]">
              <p className="text-sm font-bold text-emerald-600 uppercase tracking-widest leading-none mb-1">
                {format(selectedDate, 'EEEE', { locale: ptBR })}
              </p>
              <p className="text-lg font-black text-slate-900">
                {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
              </p>
            </div>
            <button 
              onClick={nextDay}
              className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-emerald-600 transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <div className="w-px h-8 bg-slate-100 mx-2" />
            <button 
              onClick={goToToday}
              className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
            >
              Hoje
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {appointments.length > 0 ? appointments.map((appt) => {
          const patient = patientsMap[appt.patientId];
          return (
            <motion.div 
              key={appt.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col lg:flex-row lg:items-center gap-8 group"
            >
              <div className="flex items-center gap-6 shrink-0">
                <div className="flex flex-col items-center justify-center w-20 h-20 bg-emerald-50 rounded-2xl text-emerald-700">
                  <Clock className="w-5 h-5 mb-1" />
                  <span className="text-2xl font-black">
                    {format(appt.date.toDate(), "HH:mm", { locale: ptBR })}
                  </span>
                </div>
                <div className="h-12 w-px bg-slate-100 hidden lg:block" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    appt.status === 'confirmed' ? "bg-emerald-100 text-emerald-700" : 
                    appt.status === 'pending' ? "bg-amber-100 text-amber-700" :
                    appt.status === 'cancelled' ? "bg-red-100 text-red-700" :
                    "bg-slate-100 text-slate-700"
                  )}>
                    {appt.status}
                  </span>
                  {appt.source === 'whatsapp' && (
                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                      <Phone className="w-3 h-3" /> WhatsApp
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-900 truncate">{patient?.name || 'Paciente não encontrado'}</h3>
                <div className="flex flex-wrap gap-4 mt-2">
                  <div className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
                    <Mail className="w-4 h-4" />
                    {patient?.email}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
                    <Activity className="w-4 h-4" />
                    Fisioterapia Geral
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 lg:shrink-0">
                {appt.status === 'pending' && (
                  <>
                    <button 
                      onClick={() => handleStatusChange(appt.id, 'confirmed')}
                      className="flex-1 lg:flex-none px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
                    >
                      <Check className="w-5 h-5" />
                      Confirmar
                    </button>
                    <button 
                      onClick={() => handleStatusChange(appt.id, 'cancelled')}
                      className="flex-1 lg:flex-none px-6 py-3 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all flex items-center justify-center gap-2"
                    >
                      <X className="w-5 h-5" />
                      Recusar
                    </button>
                  </>
                )}
                {appt.status === 'confirmed' && (
                  <button 
                    onClick={() => handleStatusChange(appt.id, 'completed')}
                    className="flex-1 lg:flex-none px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Concluir Atendimento
                  </button>
                )}
                {appt.status === 'completed' && (
                  <div className="flex items-center gap-2 text-emerald-600 font-bold px-4 py-2 bg-emerald-50 rounded-xl">
                    <CheckCircle2 className="w-5 h-5" />
                    Atendimento Concluído
                  </div>
                )}
              </div>
            </motion.div>
          );
        }) : (
          <div className="bg-white p-16 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <Calendar className="w-12 h-12 text-slate-200" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Nenhum agendamento para este dia</h3>
            <p className="text-slate-500 max-w-sm">Não há consultas marcadas para {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}.</p>
          </div>
        )}
      </div>

      {/* Manual Appointment Modal */}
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
              className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-lg bg-white rounded-3xl shadow-2xl z-[110] overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b flex items-center justify-between bg-white sticky top-0 z-10">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Agendamento Manual</h2>
                  <p className="text-slate-500 text-sm font-medium">Vincule um pedido do WhatsApp ao app</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleManualSchedule} className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Selecionar Paciente</label>
                  <select 
                    required
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none"
                  >
                    <option value="">Escolha um paciente...</option>
                    {allPatients.map(p => (
                      <option key={p.uid} value={p.uid}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Horário</label>
                  <div className="grid grid-cols-3 gap-3">
                    {availableTimes.map((time) => {
                      const isBusy = appointments.some(appt => 
                        format(appt.date.toDate(), 'HH:mm') === time && 
                        (appt.status === 'confirmed' || appt.status === 'pending')
                      );
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={isBusy}
                          onClick={() => setSelectedTime(time)}
                          className={cn(
                            "py-3 rounded-xl font-bold text-sm border-2 transition-all relative",
                            selectedTime === time 
                              ? "bg-emerald-600 border-emerald-600 text-white" 
                              : isBusy
                                ? "bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed"
                                : "bg-slate-50 border-transparent text-slate-600 hover:bg-emerald-50"
                          )}
                        >
                          {time}
                          {isBusy && (
                            <span className="absolute -top-1 -right-1 bg-red-100 text-red-600 p-0.5 rounded-full border border-white">
                              <X className="w-2 h-2" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>

              <div className="p-6 border-t bg-slate-50 flex justify-end gap-4">
                <button 
                  disabled={submitting || !selectedPatientId}
                  onClick={handleManualSchedule}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all disabled:opacity-50"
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
