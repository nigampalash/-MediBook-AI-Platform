import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Stethoscope, Calendar, FileText, Bot, Activity, ArrowRight, Star, Heart, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleBookNow = () => {
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Doctors', href: '#features' },
    { name: 'Specialties', href: '#specialties' },
    { name: 'AI Triage', href: '#ai' },
    { name: 'Reviews', href: '#reviews' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1329] text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden">
      {/* Background Glowing Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[130px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 w-full bg-slate-50/70 dark:bg-[#0b1329]/70 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-primary to-accent text-white shadow-md">
              <Activity size={20} className="animate-pulse" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              MediBook AI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-white transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Login/CTA Buttons */}
          <div className="flex items-center gap-4">
            {token ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-block text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="max-w-7xl mx-auto px-6 pt-12 md:pt-24 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          {/* Tagline Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary dark:bg-primary/25 dark:text-blue-300 text-xs font-bold border border-primary/20">
            <Stethoscope size={12} />
            Smart Healthcare Platform
          </span>

          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-slate-900 dark:text-white tracking-tight leading-[1.1]">
            Book Your Healthcare <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Appointments Effortlessly
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg">
            Find trusted doctors, schedule appointments instantly, manage your medical records, and receive AI-powered health triage assistance in one secure, unified portal.
          </p>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={handleBookNow}
              className="px-6 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover shadow-lg shadow-primary/25 transition-all flex items-center gap-2 group"
            >
              <span>Book Appointment</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#features"
              className="px-6 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              Explore Doctors
            </a>
          </div>

          {/* Trust indicators */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800/60 max-w-md">
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">99.8%</p>
              <p className="text-xs text-slate-400">On-Time Bookings</p>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">12,000+</p>
              <p className="text-xs text-slate-400">Verified Doctors</p>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">4.9 ★</p>
              <p className="text-xs text-slate-400">Patient Satisfaction</p>
            </div>
          </div>
        </motion.div>

        {/* Animated Hospital Dashboard Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative lg:block flex justify-center"
        >
          {/* Main Dashboard Mockup Card */}
          <div className="relative w-full max-w-[500px] h-[380px] rounded-3xl glass-panel shadow-2xl p-6 overflow-hidden border border-slate-200/60 dark:border-slate-800/60 flex flex-col justify-between">
            {/* Mock Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <span className="text-[10px] text-slate-400 font-mono">medibook.ai/dashboard</span>
            </div>

            {/* Mock Content Layout */}
            <div className="flex-1 grid grid-cols-3 gap-4 pt-4">
              {/* Sidebar Mock */}
              <div className="col-span-1 border-r border-slate-200/30 pr-2 space-y-2">
                <div className="h-6 w-full bg-slate-200/60 dark:bg-slate-800 rounded-lg" />
                <div className="h-6 w-20 bg-primary/20 rounded-lg border border-primary/20" />
                <div className="h-6 w-full bg-slate-200/60 dark:bg-slate-800 rounded-lg" />
                <div className="h-6 w-full bg-slate-200/60 dark:bg-slate-800 rounded-lg" />
              </div>

              {/* Central Section Mock */}
              <div className="col-span-2 space-y-4">
                <div className="p-3 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl border border-primary/15 flex justify-between items-center">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400">TODAY'S APPOINTMENT</p>
                    <p className="text-xs font-black">Dr. Sarah Jenkins</p>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-green-500/20 text-green-500 font-bold border border-green-500/30">
                    10:00 AM
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-slate-400">Doctor Pool Availability</span>
                    <span className="text-slate-500">82% Available</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200/60 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full w-[82%]" />
                  </div>
                </div>

                {/* Patient stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-white dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800/40 rounded-xl">
                    <p className="text-[9px] text-slate-400">Weekly Visited</p>
                    <p className="text-sm font-black mt-1 text-slate-800 dark:text-slate-200">1,248 Patients</p>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800/40 rounded-xl">
                    <p className="text-[9px] text-slate-400">AI Explanations</p>
                    <p className="text-sm font-black mt-1 text-slate-800 dark:text-slate-200">324 Reports</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mock footer stat */}
            <div className="pt-3 border-t border-slate-200/30 flex justify-between items-center text-[9px] text-slate-400">
              <span>System status: Online</span>
              <span className="flex items-center gap-1"><Heart size={8} className="text-red-500 fill-red-500 animate-beat" /> 128 bpm monitoring</span>
            </div>
          </div>

          {/* Floating Widget 1: Calendar slot */}
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[10%] right-[-5%] p-4 bg-white dark:bg-[#151f38] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl flex items-center gap-3 w-48"
          >
            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-xl text-primary">
              <Calendar size={18} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold">Video Session</p>
              <p className="text-xs font-extrabold">Monday, 10:00 AM</p>
            </div>
          </motion.div>

          {/* Floating Widget 2: Symptom Checker AI response */}
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[10%] left-[-8%] p-4 bg-white dark:bg-[#151f38] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl flex items-center gap-3 w-56"
          >
            <div className="p-2 bg-cyan-100 dark:bg-cyan-900/40 rounded-xl text-cyan-500">
              <Bot size={18} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold">AI Triage Recommendation</p>
              <p className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">Consult Cardiologist</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Feature Blocks Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200 dark:border-slate-900">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h3 className="font-display font-extrabold text-3xl md:text-4xl">
            Everything You Need for Modern Healthcare
          </h3>
          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400">
            A comprehensive, patient-centric ecosystem that integrates booking logistics, electronic records, clinical chat, and AI diagnostics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: Calendar,
              title: "Instant Booking",
              desc: "Select available slots on interactive calendars. Auto-synchronize sessions with Google, Outlook, and Apple Calendars.",
              color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20"
            },
            {
              icon: Bot,
              title: "AI Triage & Chat",
              desc: "Get initial symptom checks, risk assessments, and recommendations regarding specialties from our Gemini-powered engine.",
              color: "text-cyan-500 bg-cyan-50 dark:bg-cyan-900/20"
            },
            {
              icon: FileText,
              title: "Electronic Records",
              desc: "Securely store lab reports, blood panels, and medication lists. Request instant AI summaries explaining complex values.",
              color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
            },
            {
              icon: Stethoscope,
              title: "Telehealth Room",
              desc: "Launch high-fidelity video consultations directly in your browser. Includes integrated text chat and instant prescription sharing.",
              color: "text-purple-500 bg-purple-50 dark:bg-purple-900/20"
            }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-6 bg-white dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 space-y-4"
              >
                <div className={`p-3.5 rounded-xl inline-block ${feat.color}`}>
                  <Icon size={24} />
                </div>
                <h4 className="font-bold text-lg">{feat.title}</h4>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Specialties Selection Showcase */}
      <section id="specialties" className="bg-slate-100 dark:bg-slate-900/40 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h3 className="font-display font-extrabold text-3xl md:text-4xl">
              Meet Top Doctors Across Specialties
            </h3>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400">
              Connect directly with verified specialists online or schedule in-person clinic visits.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { label: 'Cardiology', icon: '❤️', doctors: '142 Doctors' },
              { label: 'Pediatrics', icon: '👶', doctors: '98 Doctors' },
              { label: 'Dermatology', icon: '🔬', doctors: '84 Doctors' },
              { label: 'Neurology', icon: '🧠', doctors: '64 Doctors' },
              { label: 'Orthopedics', icon: '🦴', doctors: '112 Doctors' },
              { label: 'General Care', icon: '🩺', doctors: '240 Doctors' },
            ].map((spec, index) => (
              <div
                key={index}
                onClick={handleBookNow}
                className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-lg hover:border-primary/50 text-center cursor-pointer transition-all duration-200"
              >
                <span className="text-3xl block mb-2">{spec.icon}</span>
                <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{spec.label}</p>
                <p className="text-[10px] text-slate-400 mt-1">{spec.doctors}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Certifications banner */}
      <section className="max-w-7xl mx-auto px-6 py-16 flex flex-wrap gap-8 items-center justify-around border-t border-slate-200 dark:border-slate-800/60">
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 font-semibold">
          <ShieldCheck size={28} className="text-primary" />
          <span>HIPAA Compliant Platform</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 font-semibold">
          <CheckCircle2 size={28} className="text-emerald-500" />
          <span>ISO 27001 Certified Security</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 font-semibold">
          <Star size={28} className="text-yellow-500 fill-yellow-500" />
          <span>FDA Cleared Integrations</span>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#080d1c] border-t border-slate-200 dark:border-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              MediBook AI
            </span>
            <p className="text-xs text-slate-400 leading-relaxed">
              Smart healthcare platform orchestrating appointments, patient history logs, billing checkout engines, and AI symptom analysis.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-sm mb-4">Patient Links</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/login" className="hover:text-primary">Search Doctors</Link></li>
              <li><Link to="/login" className="hover:text-primary">Symptom Checker</Link></li>
              <li><Link to="/login" className="hover:text-primary">Download Prescriptions</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm mb-4">Doctor Links</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/register" className="hover:text-primary">Register as Clinician</Link></li>
              <li><Link to="/login" className="hover:text-primary">Access Patient EMR</Link></li>
              <li><Link to="/login" className="hover:text-primary">Manage Schedule Slots</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm mb-4">Legal</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary">HIPAA Declarations</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-8 pt-8 border-t border-slate-200/50 dark:border-slate-800/40 text-center text-[10px] text-slate-500">
          © {new Date().getFullYear()} MediBook AI. All rights reserved. Built for modern health organizations.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
