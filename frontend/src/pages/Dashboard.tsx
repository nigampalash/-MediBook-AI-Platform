import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  Calendar,
  Clock,
  Video,
  User,
  Heart,
  Activity,
  FileHeart,
  DollarSign,
  Users,
  CheckCircle,
  PlusCircle,
  Sparkles,
  Bot,
  Brain,
  MessageCircleCode,
  ArrowRight
} from 'lucide-react';

interface StatsType {
  totalAppointments: number;
  totalExpenses: number;
  doctorsAvailable: number;
  reportsCount: number;
  todayAppointments?: number;
  totalPatients?: number;
  pendingApprovals?: number;
}

interface MiniAppointmentType {
  _id: string;
  doctorName: string;
  doctorSpecialty: string;
  patientName: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'upcoming' | 'completed' | 'cancelled';
  consultationType: 'in-person' | 'video';
  hospitalName?: string;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<StatsType>({
    totalAppointments: 0,
    totalExpenses: 0,
    doctorsAvailable: 2,
    reportsCount: 0,
  });
  const [appointments, setAppointments] = useState<MiniAppointmentType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch appointments list
        const appRes = await axios.get('/api/appointments');
        const appList = appRes.data;
        setAppointments(appList);

        // Fetch reports count
        let reportsCount = 0;
        try {
          const repRes = await axios.get('/api/reports');
          reportsCount = repRes.data.length;
        } catch (e) {
          reportsCount = 1;
        }

        // Fetch payments/billing for expenses
        let totalExpenses = 0;
        try {
          const payRes = await axios.get('/api/billing');
          totalExpenses = payRes.data
            .filter((p: any) => p.status === 'paid')
            .reduce((sum: number, p: any) => sum + p.amount, 0);
        } catch (e) {
          totalExpenses = 250;
        }

        if (user?.role === 'patient') {
          setStats({
            totalAppointments: appList.length,
            totalExpenses,
            doctorsAvailable: 2,
            reportsCount,
          });
        } else if (user?.role === 'doctor') {
          const uniquePatients = new Set(appList.map((a: any) => a.patientId)).size;
          const todayStr = new Date().toISOString().split('T')[0];
          const todayApps = appList.filter((a: any) => a.date === todayStr).length;
          const pending = appList.filter((a: any) => a.status === 'pending').length;

          setStats({
            totalAppointments: appList.length,
            totalExpenses: appList.length * 120, // simulate revenue
            doctorsAvailable: 1,
            reportsCount,
            todayAppointments: todayApps,
            totalPatients: uniquePatients || 1,
            pendingApprovals: pending,
          });
        } else {
          // Admin defaults
          setStats({
            totalAppointments: appList.length,
            totalExpenses: 5400,
            doctorsAvailable: 2,
            reportsCount: 4,
          });
        }
      } catch (err) {
        console.warn('API error fetching dashboard listings, seeding client-side fallbacks.');
        // Seeding client mock views
        const seedApps: MiniAppointmentType[] = [
          {
            _id: 'app-001',
            doctorName: 'Dr. Sarah Jenkins',
            doctorSpecialty: 'Cardiology',
            patientName: 'Jane Doe',
            date: '2026-07-06',
            timeSlot: '10:00',
            status: 'upcoming',
            consultationType: 'video',
          },
          {
            _id: 'app-002',
            doctorName: 'Dr. Marcus Vance',
            doctorSpecialty: 'Pediatrics',
            patientName: 'Jane Doe',
            date: '2026-07-01',
            timeSlot: '14:00',
            status: 'completed',
            consultationType: 'in-person',
          },
        ];
        setAppointments(seedApps);
        setStats({
          totalAppointments: 2,
          totalExpenses: 250,
          doctorsAvailable: 2,
          reportsCount: 1,
          todayAppointments: 0,
          totalPatients: 1,
          pendingApprovals: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Render Patient Dashboard
  const renderPatientDashboard = () => {
    const upcoming = appointments.filter(a => a.status === 'upcoming' || a.status === 'pending');
    
    return (
      <div className="space-y-6">
        {/* Welcome Premium Card */}
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-primary to-accent text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-[10%] translate-y-[10%]">
            <Heart size={300} />
          </div>
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur">Welcome Back</span>
            <h2 className="font-display font-black text-2xl md:text-3xl tracking-tight">Jane Doe</h2>
            <p className="text-xs md:text-sm text-blue-100 leading-relaxed">
              Your health timeline is updated. You have an upcoming video consultation with Dr. Jenkins scheduled for Monday at 10:00 AM.
            </p>
            <div className="pt-2 flex gap-3">
              <button
                onClick={() => navigate('/appointments')}
                className="px-4 py-2 bg-white text-primary font-bold rounded-xl text-xs shadow hover:bg-slate-50 transition-all flex items-center gap-1.5"
              >
                <PlusCircle size={14} /> Book Session
              </button>
              <button
                onClick={() => navigate('/messages')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 border border-white/20"
              >
                <Bot size={14} /> Chat AI Doctor
              </button>
            </div>
          </div>
        </div>

        {/* Stats cards grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Scheduled sessions', val: stats.totalAppointments, unit: 'Visits', icon: Calendar, color: 'text-blue-500 bg-blue-500/10' },
            { label: 'Health Expenditure', val: `$${stats.totalExpenses}`, unit: 'Total', icon: DollarSign, color: 'text-emerald-500 bg-emerald-500/10' },
            { label: 'Clinical Reports', val: stats.reportsCount, unit: 'Files', icon: FileHeart, color: 'text-rose-500 bg-rose-500/10' },
            { label: 'Specialists Active', val: stats.doctorsAvailable, unit: 'Online', icon: Activity, color: 'text-cyan-500 bg-cyan-500/10' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="p-5 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] md:text-xs text-text-mutedLight dark:text-text-mutedDark font-semibold">{stat.label}</p>
                  <p className="text-lg md:text-2xl font-black mt-1.5">{stat.val}</p>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mt-1 inline-block font-semibold">
                    {stat.unit}
                  </span>
                </div>
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Calendar and quick links container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Appointment feed */}
          <div className="lg:col-span-2 p-5 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm">Your Next Appointments</h3>
              <Link to="/appointments" className="text-xs text-primary hover:underline font-bold flex items-center gap-0.5">
                <span>View Calendar</span> <ArrowRight size={12} />
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No scheduled appointments</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map(app => (
                  <div
                    key={app._id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-primary">
                        {app.consultationType === 'video' ? <Video size={18} /> : <Calendar size={18} />}
                      </div>
                      <div>
                        <p className="text-xs font-black">{app.doctorName}</p>
                        <p className="text-[10px] text-slate-400">{app.doctorSpecialty} • {app.hospitalName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold">{app.date}</p>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold mt-1 inline-block">
                        {app.timeSlot} ({app.status})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick AI Help section */}
          <div className="p-5 bg-gradient-to-b from-slate-900 to-slate-950 text-white rounded-3xl border border-slate-800 shadow-lg space-y-4 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute right-[-10%] top-[-10%] opacity-20 pointer-events-none">
              <Brain size={140} className="text-cyan-400" />
            </div>
            <div className="space-y-2">
              <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full text-[9px] font-bold border border-cyan-500/25 flex items-center gap-1 w-max">
                <Sparkles size={8} /> Powered by Gemini
              </span>
              <h3 className="font-display font-black text-lg">AI Doctor Assistant</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Check symptoms, translate prescriptions, or get summaries explaining your latest laboratory results.
              </p>
            </div>
            <button
              onClick={() => navigate('/messages')}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <MessageCircleCode size={14} /> Ask Assistant
            </button>
          </div>
        </div>

        {/* Interactive SVG Chart for Health Activity */}
        <div className="p-5 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm">Vital Timeline</h3>
              <p className="text-[10px] text-slate-400">Weekly average cardiovascular monitoring (Heart Rate)</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 font-semibold text-red-500"><Heart size={12} className="fill-red-500" /> 74 bpm avg</span>
            </div>
          </div>
          {/* Animated line chart SVG */}
          <div className="w-full h-40">
            <svg viewBox="0 0 500 100" className="w-full h-full">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              
              {/* Path area */}
              <path d="M 0 80 Q 80 50 160 65 T 320 30 T 480 45 L 480 100 L 0 100 Z" fill="url(#chartGradient)" />
              {/* Path line */}
              <path d="M 0 80 Q 80 50 160 65 T 320 30 T 480 45" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" className="animate-path" />
              
              {/* Data points */}
              <circle cx="160" cy="65" r="4.5" fill="#2563EB" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="320" cy="30" r="4.5" fill="#06B6D4" stroke="#ffffff" strokeWidth="1.5" />
              
              {/* X Axis Labels */}
              <text x="5" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Mon</text>
              <text x="80" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Tue</text>
              <text x="160" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Wed</text>
              <text x="240" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Thu</text>
              <text x="320" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Fri</text>
              <text x="400" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Sat</text>
              <text x="465" y="95" fill="#94a3b8" fontSize="6.5" fontWeight="bold">Sun</text>
            </svg>
          </div>
        </div>
      </div>
    );
  };

  // Render Doctor Dashboard
  const renderDoctorDashboard = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayList = appointments.filter(a => a.date === todayStr);

    return (
      <div className="space-y-6">
        {/* Welcome Doctor Card */}
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-blue-900 to-slate-900 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur text-blue-300">Clinician Portal</span>
            <h2 className="font-display font-black text-2xl md:text-3xl tracking-tight">{user?.name}</h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              You have {stats.todayAppointments || 0} consultations scheduled for today. Access patient histories and prepare electronic records using the links below.
            </p>
            <div className="pt-2 flex gap-3">
              <button
                onClick={() => navigate('/appointments')}
                className="px-4 py-2 bg-primary text-white font-bold rounded-xl text-xs shadow hover:bg-primary-hover transition-all flex items-center gap-1.5"
              >
                <Calendar size={14} /> Schedule Slots
              </button>
              <button
                onClick={() => navigate('/patients')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 border border-slate-700"
              >
                <User size={14} /> View Patients List
              </button>
            </div>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Today\'s Consults', val: stats.todayAppointments || 0, unit: 'Schedules', icon: Clock, color: 'text-blue-400 bg-blue-500/10' },
            { label: 'Active Patients', val: stats.totalPatients || 0, unit: 'Unique', icon: Users, color: 'text-emerald-400 bg-emerald-500/10' },
            { label: 'Pending Bookings', val: stats.pendingApprovals || 0, unit: 'Requests', icon: AlertTriangleIcon, color: 'text-amber-400 bg-amber-500/10' },
            { label: 'Clinic Revenue', val: `$${stats.totalExpenses}`, unit: 'Month', icon: DollarSign, color: 'text-cyan-400 bg-cyan-500/10' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="p-5 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] md:text-xs text-text-mutedLight dark:text-text-mutedDark font-semibold">{stat.label}</p>
                  <p className="text-lg md:text-2xl font-black mt-1.5">{stat.val}</p>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mt-1 inline-block font-semibold">
                    {stat.unit}
                  </span>
                </div>
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Clinical tasks and scheduling */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-5 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm pb-3 border-b border-slate-100 dark:border-slate-800">
              Today's Schedule ({todayStr})
            </h3>
            {todayList.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No consultations scheduled for today.</p>
            ) : (
              <div className="space-y-3">
                {todayList.map(app => (
                  <div
                    key={app._id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold">
                        {app.patientName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-black">{app.patientName}</p>
                        <p className="text-[10px] text-slate-400 capitalize">{app.consultationType} consultation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2.5 py-1 rounded-full bg-primary/10 text-primary font-bold">
                        {app.timeSlot}
                      </span>
                      {app.consultationType === 'video' && (
                        <button
                          onClick={() => navigate('/messages')}
                          className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-sm transition-all"
                          title="Start Video Call"
                        >
                          <Video size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick AI Symptom analysis helper */}
          <div className="p-5 bg-gradient-to-b from-[#111827] to-[#1f2937] text-white rounded-3xl border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="px-2 py-0.5 bg-primary/20 text-blue-400 rounded-full text-[9px] font-bold border border-primary/25 w-max block">
                Clinical AI Toolkit
              </span>
              <h3 className="font-display font-black text-base">Prescription Assistant</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Check potential drug-allergy interactions or get layperson translations for prescriptions to improve compliance.
              </p>
            </div>
            <button
              onClick={() => navigate('/prescriptions')}
              className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1"
            >
              <Sparkles size={14} /> Open Prescriptions
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Helper alert-triangle icon replacement
  const AlertTriangleIcon = (props: any) => (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );

  return (
    <div className="relative">
      {user?.role === 'patient' && renderPatientDashboard()}
      {user?.role === 'doctor' && renderDoctorDashboard()}
      {(user?.role === 'admin' || user?.role === 'hospital') && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl">
            <h2 className="font-display font-black text-2xl">Administrative Dashboard</h2>
            <p className="text-xs text-slate-400 mt-1">Manage hospital networks, doctor pool, billing cycles, and AI usage metrics.</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <p className="text-xs text-slate-400 font-semibold">Total Bookings</p>
              <p className="text-2xl font-black mt-1.5">{stats.totalAppointments}</p>
            </div>
            <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <p className="text-xs text-slate-400 font-semibold">Hospital Revenue</p>
              <p className="text-2xl font-black mt-1.5">$5,400</p>
            </div>
            <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <p className="text-xs text-slate-400 font-semibold">Clinicians Registered</p>
              <p className="text-2xl font-black mt-1.5">2</p>
            </div>
            <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <p className="text-xs text-slate-400 font-semibold">Patients Count</p>
              <p className="text-2xl font-black mt-1.5">1</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
