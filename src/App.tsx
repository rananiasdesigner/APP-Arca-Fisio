import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { auth } from './firebase';
import { signOut } from 'firebase/auth';
import { 
  Calendar, 
  FileText, 
  Home, 
  LogOut, 
  Menu, 
  Settings, 
  User as UserIcon, 
  Users, 
  X,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Pages (to be implemented)
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import Reports from './pages/Reports';
import AdminDashboard from './pages/AdminDashboard';
import AdminPatients from './pages/AdminPatients';
import AdminAgenda from './pages/AdminAgenda';
import About from './pages/About';

const PrivateRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, profile, loading, isAdmin } = useAuth();

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
      />
    </div>
  );

  if (!user) return <Navigate to="/login" />;
  if (adminOnly && !isAdmin) return <Navigate to="/" />;

  return <>{children}</>;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, isAdmin } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const navItems = isAdmin ? [
    { label: 'Dashboard', icon: Home, path: '/admin' },
    { label: 'Pacientes', icon: Users, path: '/admin/patients' },
    { label: 'Agenda', icon: Calendar, path: '/admin/agenda' },
    { label: 'Sobre a Arca', icon: UserIcon, path: '/about' },
  ] : [
    { label: 'Início', icon: Home, path: '/' },
    { label: 'Sobre a Arca', icon: UserIcon, path: '/about' },
    { label: 'Consultas', icon: Calendar, path: '/appointments' },
    { label: 'Relatórios', icon: FileText, path: '/reports' },
    { label: 'Suporte WhatsApp', icon: MessageCircle, path: 'https://wa.me/5511998485171', external: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className={cn(
        "md:hidden border-b px-4 py-3 flex items-center justify-between sticky top-0 z-50",
        isAdmin ? "bg-slate-900 text-white border-slate-800" : "bg-white border-slate-100"
      )}>
        <div className="flex items-center gap-2">
          <img 
            src="https://storage.googleapis.com/cloud-run-dev-internal-ais-attachments/dow3vfctywt7ynni2ctn7i/668a6f37-60e0-473f-8566-26e9599d1461/input_file_0.png" 
            alt="Arca fisio Logo" 
            className="w-10 h-10 object-contain rounded-lg"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <span className={cn("font-bold text-lg leading-none", isAdmin ? "text-white" : "text-emerald-900")}>Arca fisio</span>
            {isAdmin && <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Admin</span>}
          </div>
        </div>
        <button onClick={() => setIsMenuOpen(true)} className={cn("p-2", isAdmin ? "text-slate-400" : "text-slate-600")}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar (Desktop) */}
      <aside className={cn(
        "hidden md:flex flex-col w-64 border-r h-screen sticky top-0 transition-colors duration-500",
        isAdmin ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
          <img 
            src="https://storage.googleapis.com/cloud-run-dev-internal-ais-attachments/dow3vfctywt7ynni2ctn7i/668a6f37-60e0-473f-8566-26e9599d1461/input_file_0.png" 
            alt="Arca fisio Logo" 
            className="w-12 h-12 object-contain rounded-xl shadow-lg"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <span className={cn("font-bold text-xl tracking-tight leading-none", isAdmin ? "text-white" : "text-emerald-900")}>Arca fisio</span>
            {isAdmin && <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mt-1">Gestão Clínica</span>}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            item.external ? (
              <a
                key={item.label}
                href={item.path}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 text-emerald-400 hover:bg-white/5 rounded-xl transition-all group font-bold"
              >
                <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>{item.label}</span>
              </a>
            ) : (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                  isAdmin 
                    ? "text-slate-400 hover:bg-white/5 hover:text-white" 
                    : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                )}
              >
                <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          ))}
        </nav>

        <div className={cn("p-4 border-t", isAdmin ? "border-slate-800" : "border-slate-100")}>
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              isAdmin ? "bg-slate-800 text-emerald-400" : "bg-emerald-100 text-emerald-700"
            )}>
              <UserIcon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-semibold truncate", isAdmin ? "text-white" : "text-slate-900")}>{profile?.name}</p>
              <p className={cn("text-xs truncate capitalize", isAdmin ? "text-emerald-500 font-bold" : "text-slate-500")}>{profile?.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors",
              isAdmin ? "text-red-400 hover:bg-red-500/10" : "text-red-600 hover:bg-red-50"
            )}
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={cn(
                "fixed right-0 top-0 bottom-0 w-72 z-[70] md:hidden flex flex-col shadow-2xl",
                isAdmin ? "bg-slate-900 text-white" : "bg-white"
              )}
            >
              <div className={cn("p-6 flex items-center justify-between border-b", isAdmin ? "border-slate-800" : "border-slate-100")}>
                <span className={cn("font-bold text-xl", isAdmin ? "text-white" : "text-emerald-900")}>Menu</span>
                <button onClick={() => setIsMenuOpen(false)} className={cn("p-2", isAdmin ? "text-slate-400" : "text-slate-500")}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                  item.external ? (
                    <a
                      key={item.label}
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-4 px-4 py-4 text-emerald-400 hover:bg-white/5 rounded-2xl transition-colors font-bold"
                    >
                      <item.icon className="w-6 h-6" />
                      <span className="text-lg">{item.label}</span>
                    </a>
                  ) : (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-4 py-4 rounded-2xl transition-colors",
                        isAdmin 
                          ? "text-slate-300 hover:bg-white/5 hover:text-white" 
                          : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                      )}
                    >
                      <item.icon className="w-6 h-6" />
                      <span className="font-semibold text-lg">{item.label}</span>
                    </Link>
                  )
                ))}
              </nav>
              <div className={cn("p-6 border-t", isAdmin ? "border-slate-800" : "border-slate-100")}>
                <button 
                  onClick={handleLogout}
                  className={cn(
                    "w-full flex items-center justify-center gap-3 px-4 py-4 rounded-2xl font-bold",
                    isAdmin ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"
                  )}
                >
                  <LogOut className="w-6 h-6" />
                  Sair da conta
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={
            <PrivateRoute>
              <Layout><Dashboard /></Layout>
            </PrivateRoute>
          } />
          
          <Route path="/appointments" element={
            <PrivateRoute>
              <Layout><Appointments /></Layout>
            </PrivateRoute>
          } />
          
          <Route path="/reports" element={
            <PrivateRoute>
              <Layout><Reports /></Layout>
            </PrivateRoute>
          } />

          <Route path="/about" element={
            <PrivateRoute>
              <Layout><About /></Layout>
            </PrivateRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <PrivateRoute adminOnly>
              <Layout><AdminDashboard /></Layout>
            </PrivateRoute>
          } />
          
          <Route path="/admin/patients" element={
            <PrivateRoute adminOnly>
              <Layout><AdminPatients /></Layout>
            </PrivateRoute>
          } />
          
          <Route path="/admin/agenda" element={
            <PrivateRoute adminOnly>
              <Layout><AdminAgenda /></Layout>
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
