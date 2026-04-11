import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  Timestamp,
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';
import { 
  Users, 
  Search, 
  FileText, 
  Plus, 
  X, 
  ChevronRight, 
  Activity, 
  TrendingUp, 
  CheckCircle2,
  User as UserIcon,
  Calendar,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

export default function AdminPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientReports, setPatientReports] = useState<any[]>([]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Report Form State
  const [reportData, setReportData] = useState({
    description: '',
    evolution: '',
    recommendations: '',
    appointmentId: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'patient'),
      orderBy('name', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedPatient) return;

    const q = query(
      collection(db, 'reports'),
      where('patientId', '==', selectedPatient.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPatientReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [selectedPatient]);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reports'), {
        patientId: selectedPatient.uid,
        appointmentId: reportData.appointmentId || 'manual',
        date: serverTimestamp(),
        description: reportData.description,
        evolution: reportData.evolution,
        recommendations: reportData.recommendations,
        professionalId: auth.currentUser?.uid || 'admin'
      });

      setIsReportModalOpen(false);
      setReportData({ description: '', evolution: '', recommendations: '', appointmentId: '' });
    } catch (error) {
      console.error("Error creating report:", error);
      alert("Erro ao criar relatório.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestão de Pacientes</h1>
          <p className="text-slate-500 font-medium">Visualize históricos e crie relatórios clínicos.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar paciente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Patients List */}
        <div className="lg:col-span-1 space-y-4">
          {filteredPatients.length > 0 ? filteredPatients.map((patient) => (
            <motion.div 
              key={patient.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setSelectedPatient(patient)}
              className={`p-5 rounded-3xl border transition-all cursor-pointer group ${
                selectedPatient?.id === patient.id 
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200" 
                  : "bg-white border-slate-100 text-slate-600 hover:border-emerald-200 hover:shadow-md"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                  selectedPatient?.id === patient.id ? "bg-white/20 text-white" : "bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                }`}>
                  <UserIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold truncate ${
                    selectedPatient?.id === patient.id ? "text-white" : "text-slate-900"
                  }`}>
                    {patient.name}
                  </h3>
                  <p className={`text-xs font-medium truncate ${
                    selectedPatient?.id === patient.id ? "text-white/70" : "text-slate-500"
                  }`}>
                    {patient.email}
                  </p>
                </div>
                <ChevronRight className={`w-5 h-5 shrink-0 transition-colors ${
                  selectedPatient?.id === patient.id ? "text-white" : "text-slate-300 group-hover:text-emerald-600"
                }`} />
              </div>
            </motion.div>
          )) : (
            <div className="bg-white p-8 rounded-3xl border-2 border-dashed border-slate-200 text-center">
              <p className="text-slate-500 font-medium">Nenhum paciente encontrado.</p>
            </div>
          )}
        </div>

        {/* Patient Detail & History */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedPatient ? (
              <motion.div 
                key={selectedPatient.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
              >
                <div className="bg-emerald-600 p-8 text-white">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                        <UserIcon className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-black">{selectedPatient.name}</h2>
                        <p className="text-emerald-50/80 font-medium">{selectedPatient.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsReportModalOpen(true)}
                      className="px-6 py-3 bg-white text-emerald-700 font-bold rounded-2xl shadow-lg shadow-emerald-900/20 hover:bg-emerald-50 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Novo Relatório
                    </button>
                  </div>
                </div>

                <div className="p-8">
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    Histórico de Relatórios
                  </h3>

                  <div className="space-y-6">
                    {patientReports.length > 0 ? patientReports.map((report) => (
                      <div key={report.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                              <Calendar className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Data da Sessão</p>
                              <p className="font-bold text-slate-900">
                                {format(report.date.toDate(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Horário</p>
                            <p className="font-bold text-slate-900">
                              {format(report.date.toDate(), "HH:mm 'h'", { locale: ptBR })}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200/50">
                          <div className="md:col-span-1">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Descrição</h4>
                            <div className="text-sm text-slate-700 font-medium leading-relaxed">
                              <ReactMarkdown>{report.description}</ReactMarkdown>
                            </div>
                          </div>
                          <div className="md:col-span-1">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Evolução</h4>
                            <div className="text-sm text-slate-700 font-medium leading-relaxed">
                              <ReactMarkdown>{report.evolution}</ReactMarkdown>
                            </div>
                          </div>
                          <div className="md:col-span-1">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Recomendações</h4>
                            <div className="text-sm text-slate-700 font-medium leading-relaxed">
                              <ReactMarkdown>{report.recommendations}</ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="bg-slate-50 p-12 rounded-3xl border-2 border-dashed border-slate-200 text-center">
                        <p className="text-slate-400 font-bold">Nenhum relatório registrado para este paciente.</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[500px] bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-8">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
                  <Users className="w-12 h-12 text-slate-200" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Selecione um paciente</h3>
                <p className="text-slate-500 max-w-xs">Escolha um paciente na lista ao lado para gerenciar seu histórico e atendimentos.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* New Report Modal */}
      <AnimatePresence>
        {isReportModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsReportModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[5%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl bg-white rounded-3xl shadow-2xl z-[110] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b flex items-center justify-between bg-white sticky top-0 z-10">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Novo Relatório Clínico</h2>
                  <p className="text-slate-500 text-sm font-medium">Paciente: <span className="text-emerald-600 font-bold">{selectedPatient?.name}</span></p>
                </div>
                <button onClick={() => setIsReportModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleCreateReport} className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Descrição do Atendimento</label>
                  <textarea 
                    required
                    value={reportData.description}
                    onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all min-h-[120px]"
                    placeholder="Descreva o que foi realizado na sessão..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Evolução do Paciente</label>
                  <textarea 
                    required
                    value={reportData.evolution}
                    onChange={(e) => setReportData({ ...reportData, evolution: e.target.value })}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all min-h-[120px]"
                    placeholder="Descreva a evolução observada..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Recomendações</label>
                  <textarea 
                    required
                    value={reportData.recommendations}
                    onChange={(e) => setReportData({ ...reportData, recommendations: e.target.value })}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all min-h-[120px]"
                    placeholder="Orientações e exercícios para casa..."
                  />
                </div>
              </form>

              <div className="p-6 border-t bg-slate-50 flex justify-end gap-4">
                <button 
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-2xl transition-all"
                >
                  Cancelar
                </button>
                <button 
                  disabled={submitting}
                  onClick={handleCreateReport}
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all disabled:opacity-50"
                >
                  {submitting ? 'Salvando...' : 'Salvar Relatório'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
