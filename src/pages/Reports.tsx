import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { FileText, Clock, ChevronRight, Search, TrendingUp, Activity, User, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function Reports() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'reports'),
      where('patientId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredReports = reports.filter(report => 
    report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    format(report.date.toDate(), 'dd/MM/yyyy').includes(searchTerm)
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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Meus Relatórios</h1>
          <p className="text-slate-500 font-medium">Acompanhe sua evolução clínica detalhada.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar por data ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Reports List */}
        <div className="lg:col-span-1 space-y-4">
          {filteredReports.length > 0 ? filteredReports.map((report) => (
            <motion.div 
              key={report.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setSelectedReport(report)}
              className={`p-5 rounded-3xl border transition-all cursor-pointer group ${
                selectedReport?.id === report.id 
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200" 
                  : "bg-white border-slate-100 text-slate-600 hover:border-emerald-200 hover:shadow-md"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                  selectedReport?.id === report.id ? "bg-white/20 text-white" : "bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                }`}>
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold uppercase tracking-wider mb-1 ${
                    selectedReport?.id === report.id ? "text-white/80" : "text-slate-400"
                  }`}>
                    {format(report.date.toDate(), "dd 'de' MMMM", { locale: ptBR })}
                  </p>
                  <h3 className={`font-bold truncate ${
                    selectedReport?.id === report.id ? "text-white" : "text-slate-900"
                  }`}>
                    Sessão de Fisioterapia
                  </h3>
                  <div className={`flex items-center gap-1.5 text-xs font-medium mt-2 ${
                    selectedReport?.id === report.id ? "text-white/70" : "text-slate-500"
                  }`}>
                    <Clock className="w-3 h-3" />
                    {format(report.date.toDate(), "HH:mm 'h'", { locale: ptBR })}
                  </div>
                </div>
              </div>
            </motion.div>
          )) : (
            <div className="bg-white p-8 rounded-3xl border-2 border-dashed border-slate-200 text-center">
              <p className="text-slate-500 font-medium">Nenhum relatório encontrado.</p>
            </div>
          )}
        </div>

        {/* Report Detail View */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedReport ? (
              <motion.div 
                key={selectedReport.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
              >
                <div className="bg-emerald-600 p-8 text-white">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-white/80 text-sm font-bold uppercase tracking-widest mb-2">
                        <Activity className="w-4 h-4" />
                        Relatório de Evolução
                      </div>
                      <h2 className="text-3xl font-black">Sessão de Fisioterapia</h2>
                      <p className="text-emerald-50/80 font-medium mt-1">
                        {format(selectedReport.date.toDate(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white/60 uppercase tracking-wider">Profissional</p>
                          <p className="font-bold">Drª Evelyn Carvalho</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 space-y-10">
                  <section>
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-600" />
                      Descrição do Atendimento
                    </h3>
                    <div className="prose prose-slate max-w-none text-slate-700 font-medium leading-relaxed">
                      <ReactMarkdown>{selectedReport.description}</ReactMarkdown>
                    </div>
                  </section>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <section className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                        Evolução do Paciente
                      </h3>
                      <div className="text-slate-700 font-medium leading-relaxed">
                        <ReactMarkdown>{selectedReport.evolution}</ReactMarkdown>
                      </div>
                    </section>

                    <section className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Recomendações
                      </h3>
                      <div className="text-slate-700 font-medium leading-relaxed">
                        <ReactMarkdown>{selectedReport.recommendations}</ReactMarkdown>
                      </div>
                    </section>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-8">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
                  <FileText className="w-12 h-12 text-slate-200" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Selecione um relatório</h3>
                <p className="text-slate-500 max-w-xs">Clique em um relatório na lista ao lado para visualizar os detalhes completos da sua sessão.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
