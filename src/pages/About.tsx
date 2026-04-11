import React from 'react';
import { motion } from 'motion/react';
import { User, Award, Heart, BookOpen, Star } from 'lucide-react';

export default function About() {
  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full md:w-80 shrink-0 bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <img 
            src="https://storage.googleapis.com/cloud-run-dev-internal-ais-attachments/dow3vfctywt7ynni2ctn7i/c92982d6-1188-4903-8566-26e9599d1461/input_file_0.png" 
            alt="Drª Evelyn Carvalho" 
            className="w-full aspect-[3/4] object-cover rounded-[2rem] shadow-lg border-4 border-emerald-50 mb-6"
            referrerPolicy="no-referrer"
          />
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-emerald-950 leading-tight">Drª Evelyn Carvalho</h1>
            <p className="text-emerald-600 font-bold text-lg">Fisioterapeuta</p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 italic">
                Pediátrica
              </span>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 italic">
                Neonatal
              </span>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 italic">
                Neurológica
              </span>
            </div>
          </div>
        </motion.div>

        {/* Content Section */}
        <div className="flex-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100"
          >
            <div className="space-y-6">
              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-emerald-900 leading-tight">
                  Seja bem-vindo(a) a Arca Fisio.
                </h2>
                <p className="text-xl text-slate-600 leading-relaxed italic border-l-4 border-emerald-200 pl-6 py-2">
                  "Aqui, cada atendimento é pensado com carinho, escuta e propósito. Respeitando histórias, acolhendo famílias e transformando vidas!"
                </p>
              </div>

              <div className="space-y-6 text-slate-600 text-lg leading-relaxed">
                <p>
                  Sou Dra. Evelyn Carvalho, fisioterapeuta dedicada ao cuidado de bebês, crianças e idosos, com atuação voltada para reabilitação neuológica e funcional.
                </p>
                <p>
                  Acredito que a fisioterapia vai muito além de exercícios, ela é um caminho para devolver autonomia, promover desenvolvimento e melhorar a qualidade de vida.
                </p>
                <p>
                  Meu trabalho é baseado em evidência científica, mas principalmente por sensibilidade e conexão com cada paciente e sua família.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
                <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 mb-4">
                    <Award className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-emerald-950 mb-2">Especialização</h3>
                  <p className="text-slate-600 text-sm">Pós graduada em Fisioterapia Pediátrica e Neonatal</p>
                </div>
                <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 mb-4">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-emerald-950 mb-2">Propósito</h3>
                  <p className="text-slate-600 text-sm">Cuidando do início de tudo com atenção e delicadeza</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Additional Info */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/40 border border-slate-100 flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-emerald-600">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Método</p>
                <p className="font-bold text-slate-800">Científico</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/40 border border-slate-100 flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-emerald-600">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Foco</p>
                <p className="font-bold text-slate-800">Autonomia</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/40 border border-slate-100 flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-emerald-600">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Público</p>
                <p className="font-bold text-slate-800">Multigeracional</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
