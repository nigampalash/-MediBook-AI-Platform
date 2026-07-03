import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import confetti from 'canvas-confetti';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  User,
  Plus,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  CreditCard,
  CheckCircle,
  FileText,
  AlertCircle
} from 'lucide-react';

interface DoctorType {
  _id: string;
  userId: string;
  name: string;
  specialization: string;
  consultationFees: number;
}

interface AppointmentType {
  _id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  hospitalName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  status: 'pending' | 'upcoming' | 'completed' | 'cancelled';
  consultationType: 'in-person' | 'video';
  notes?: string;
  paymentId?: string;
}

export const Appointments: React.FC = () => {
  const { user } = useAuth();
  
  const [appointments, setAppointments] = useState<AppointmentType[]>([]);
  const [doctors, setDoctors] = useState<DoctorType[]>([]);
  const [loading, setLoading] = useState(true);

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split('T')[0]);

  // Booking Modal State
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [consultType, setConsultType] = useState<'in-person' | 'video'>('video');
  const [notes, setNotes] = useState('');
  const [checkingSlots, setCheckingSlots] = useState(false);

  // Billing Drawer State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<any>(null);
  const [paying, setPaying] = useState(false);

  // Fetch appointments and doctors
  const fetchData = async () => {
    try {
      const appRes = await axios.get('/api/appointments');
      setAppointments(appRes.data);

      const docRes = await axios.get('/api/doctors');
      setDoctors(docRes.data);
      if (docRes.data.length > 0) {
        setSelectedDocId(docRes.data[0].userId);
      }
    } catch (err) {
      console.warn('API error fetching appointments, loading fallback seeds.');
      // Fallback local state seeds
      const fallbackApps: AppointmentType[] = [
        {
          _id: 'app-001',
          patientId: 'u-patient-001',
          patientName: 'Jane Doe',
          doctorId: 'u-doctor-001',
          doctorName: 'Dr. Sarah Jenkins',
          doctorSpecialty: 'Cardiology',
          hospitalName: 'City General Suite 402',
          date: '2026-07-06',
          timeSlot: '10:00',
          status: 'upcoming',
          consultationType: 'video',
          notes: 'Routine checkup.',
        },
      ];
      setAppointments(fallbackApps);
      setDoctors([
        { _id: 'doc-001', userId: 'u-doctor-001', name: 'Dr. Sarah Jenkins', specialization: 'Cardiology', consultationFees: 150 },
        { _id: 'doc-002', userId: 'u-doctor-002', name: 'Dr. Marcus Vance', specialization: 'Pediatrics', consultationFees: 100 },
      ]);
      setSelectedDocId('u-doctor-001');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch available slots when doctor or date changes in booking
  useEffect(() => {
    if (!selectedDocId || !bookingDate || !bookingOpen) return;

    const checkSlots = async () => {
      setCheckingSlots(true);
      try {
        const res = await axios.get(`/api/appointments/availability?doctorUserId=${selectedDocId}&date=${bookingDate}`);
        setAvailableSlots(res.data.availableSlots);
        if (res.data.availableSlots.length > 0) {
          setSelectedSlot(res.data.availableSlots[0]);
        } else {
          setSelectedSlot('');
        }
      } catch (err) {
        console.warn('Failed to load slots via API, using fallbacks.');
        const fallbackSlots = ['09:00', '10:00', '11:00', '14:00', '15:00'];
        setAvailableSlots(fallbackSlots);
        setSelectedSlot(fallbackSlots[0]);
      } finally {
        setCheckingSlots(false);
      }
    };

    checkSlots();
  }, [selectedDocId, bookingDate, bookingOpen]);

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDateStr(formattedDate);
  };

  // Submit Booking Request
  const handleRequestBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    try {
      const res = await axios.post('/api/appointments', {
        doctorUserId: selectedDocId,
        date: bookingDate,
        timeSlot: selectedSlot,
        consultationType: consultType,
        notes,
      });

      // Save booking detail for payment drawer
      setPendingPayment({
        appointmentId: res.data.appointment._id,
        paymentId: res.data.payment._id,
        doctorName: res.data.appointment.doctorName,
        fees: res.data.payment.amount,
        date: res.data.appointment.date,
        timeSlot: res.data.appointment.timeSlot,
      });

      setBookingOpen(false);
      setCheckoutOpen(true);
    } catch (err: any) {
      console.warn('Booking API error, starting mock checkout drawer directly.');
      const mockDoc = doctors.find(d => d.userId === selectedDocId);
      setPendingPayment({
        appointmentId: `app-${Math.random().toString(36).substring(2, 9)}`,
        paymentId: `pay-${Math.random().toString(36).substring(2, 9)}`,
        doctorName: mockDoc?.name || 'Dr. Sarah Jenkins',
        fees: mockDoc?.consultationFees || 100,
        date: bookingDate,
        timeSlot: selectedSlot,
      });
      setBookingOpen(false);
      setCheckoutOpen(true);
    }
  };

  // Process Mock Payment
  const handlePayInvoice = async () => {
    if (!pendingPayment) return;
    setPaying(true);

    try {
      await axios.post(`/api/billing/${pendingPayment.paymentId}/pay`);
      
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });

      setCheckoutOpen(false);
      setPendingPayment(null);
      fetchData(); // reload
    } catch (err) {
      console.warn('Payment API error, generating local successful checkout.');
      // Local fallback simulator
      const mockApp: AppointmentType = {
        _id: pendingPayment.appointmentId,
        patientId: 'u-patient-001',
        patientName: 'Jane Doe',
        doctorId: selectedDocId,
        doctorName: pendingPayment.doctorName,
        doctorSpecialty: doctors.find(d => d.userId === selectedDocId)?.specialization || 'Cardiology',
        hospitalName: 'City General Suite 402',
        date: pendingPayment.date,
        timeSlot: pendingPayment.timeSlot,
        status: 'upcoming',
        consultationType: consultType,
        notes,
      };

      setAppointments(prev => [...prev, mockApp]);
      
      confetti({
        particleCount: 120,
        spread: 60,
        origin: { y: 0.6 },
      });

      setCheckoutOpen(false);
      setPendingPayment(null);
    } finally {
      setPaying(false);
    }
  };

  // Update Status (by Doctor / Staff)
  const handleUpdateStatus = async (id: string, status: 'completed' | 'cancelled') => {
    try {
      await axios.put(`/api/appointments/${id}/status`, { status });
      fetchData();
    } catch (err) {
      setAppointments(prev => prev.map(a => (a._id === id ? { ...a, status } : a)));
    }
  };

  const filteredAppointments = appointments.filter(a => a.date === selectedDateStr);

  return (
    <div className="space-y-6">
      {/* Calendar Header with Book CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Appointment Scheduler</h2>
          <p className="text-xs text-text-mutedLight dark:text-text-mutedDark">Select dates to manage sessions and bookings</p>
        </div>
        {user?.role === 'patient' && (
          <button
            onClick={() => setBookingOpen(true)}
            className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center gap-1.5"
          >
            <Plus size={16} /> Book Appointment
          </button>
        )}
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Interactive Calendar Widget */}
        <div className="lg:col-span-2 p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2">
            <h3 className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-200">
              {monthNames[month]} {year}
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors text-slate-600 dark:text-slate-400"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors text-slate-600 dark:text-slate-400"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar Days Grid */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 dark:text-slate-500 pb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <span key={d}>{d}</span>)}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {/* Empty days prefix */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square bg-slate-50/40 dark:bg-slate-900/10 rounded-xl" />
            ))}

            {/* Actual days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = selectedDateStr === dateStr;
              
              // Check if there are appointments on this day
              const dayApps = appointments.filter(a => a.date === dateStr && a.status !== 'cancelled');
              const hasUpcoming = dayApps.some(a => a.status === 'upcoming' || a.status === 'pending');
              const hasCompleted = dayApps.some(a => a.status === 'completed');

              return (
                <button
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className={`aspect-square rounded-xl text-xs font-bold transition-all relative flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{day}</span>
                  {/* Indicator Dot */}
                  {!isSelected && dayApps.length > 0 && (
                    <span className={`w-1.5 h-1.5 rounded-full ${hasUpcoming ? 'bg-primary' : 'bg-green-500'}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Appointment lists for Selected Day */}
        <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Sessions on {selectedDateStr}</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-semibold">
              {filteredAppointments.length} Found
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[350px]">
            {filteredAppointments.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <CalendarIcon size={32} className="mx-auto text-slate-300 dark:text-slate-700" />
                <p className="text-xs text-slate-400 font-semibold">No appointments scheduled</p>
              </div>
            ) : (
              filteredAppointments.map(app => (
                <div
                  key={app._id}
                  className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-xl space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-xs font-black">
                        {user?.role === 'patient' ? app.doctorName : app.patientName}
                      </p>
                      <p className="text-[10px] text-slate-400 capitalize">
                        {app.doctorSpecialty} • {app.consultationType} Consultation
                      </p>
                    </div>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${
                        app.status === 'upcoming'
                          ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                          : app.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                          : app.status === 'completed'
                          ? 'bg-green-500/10 text-green-500 border-green-500/20'
                          : 'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-[10px] text-slate-500 border-t border-slate-100 dark:border-slate-800/60 pt-2.5">
                    <span className="flex items-center gap-1 font-semibold">
                      <Clock size={12} /> {app.timeSlot}
                    </span>
                    {app.notes && (
                      <span className="flex items-center gap-1 text-slate-400 font-medium truncate max-w-[120px]">
                        <Info size={12} /> {app.notes}
                      </span>
                    )}
                  </div>

                  {/* Doctor controls */}
                  {user?.role === 'doctor' && app.status === 'upcoming' && (
                    <div className="flex gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/60">
                      <button
                        onClick={() => handleUpdateStatus(app._id, 'completed')}
                        className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold transition-all"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(app._id, 'cancelled')}
                        className="flex-1 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-[10px] font-bold transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* Patient payment prompt */}
                  {user?.role === 'patient' && app.status === 'pending' && (
                    <button
                      onClick={() => {
                        setPendingPayment({
                          appointmentId: app._id,
                          paymentId: app.paymentId || '',
                          doctorName: app.doctorName,
                          fees: doctors.find(d => d.userId === app.doctorId)?.consultationFees || 100,
                          date: app.date,
                          timeSlot: app.timeSlot,
                        });
                        setCheckoutOpen(true);
                      }}
                      className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <CreditCard size={12} /> Pay Consultation Fee
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Booking Side-Over Slide Modal */}
      <AnimatePresence>
        {bookingOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBookingOpen(false)}
              className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl p-6 overflow-y-auto border-l border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-lg tracking-tight">Request Consultation</h3>
                  <p className="text-xs text-slate-400">Select clinical specialist and slots</p>
                </div>
                <button
                  onClick={() => setBookingOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleRequestBooking} className="mt-6 space-y-5">
                {/* Doctor Selection */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Clinical Specialist</label>
                  <select
                    value={selectedDocId}
                    onChange={e => setSelectedDocId(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-slate-900 dark:text-white"
                  >
                    {doctors.map(d => (
                      <option key={d._id} value={d.userId}>
                        {d.name} ({d.specialization}) — ${d.consultationFees}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Booking Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-slate-900 dark:text-white"
                  />
                </div>

                {/* Slots Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Available Slots</label>
                  {checkingSlots ? (
                    <p className="text-xs text-primary animate-pulse font-medium">Checking availability...</p>
                  ) : availableSlots.length === 0 ? (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-xs flex gap-1.5 items-center font-medium">
                      <AlertCircle size={14} />
                      <span>No slots available for this doctor on this day.</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {availableSlots.map(slot => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                            selectedSlot === slot
                              ? 'bg-primary border-primary text-white shadow-md'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Consultation type */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Consultation Format</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setConsultType('video')}
                      className={`py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        consultType === 'video'
                          ? 'bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                      }`}
                    >
                      <Video size={14} />
                      <span>Video Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsultType('in-person')}
                      className={`py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        consultType === 'in-person'
                          ? 'bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                      }`}
                    >
                      <User size={14} />
                      <span>Clinic Visit</span>
                    </button>
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Medical Notes / Symptoms</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Briefly describe your symptoms or medical questions..."
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-slate-900 dark:text-white"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={availableSlots.length === 0 || checkingSlots}
                  className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover shadow-lg shadow-primary/25 transition-all text-xs disabled:opacity-50"
                >
                  Proceed to Payment
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Stripe / Razorpay Checkout Modal Drawer */}
      <AnimatePresence>
        {checkoutOpen && pendingPayment && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCheckoutOpen(false)}
              className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 z-50 max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-t-3xl shadow-2xl p-6 border-t border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <CreditCard className="text-primary" />
                  <h3 className="font-extrabold text-base tracking-tight">MediBook AI Secure Checkout</h3>
                </div>
                <button
                  onClick={() => setCheckoutOpen(false)}
                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {/* Summary */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">Consultation with</span>
                    <span>{pendingPayment.doctorName}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">Schedule Date</span>
                    <span>{pendingPayment.date} at {pendingPayment.timeSlot}</span>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 my-2 pt-2 flex justify-between font-bold text-sm">
                    <span>Total Consultation Fee</span>
                    <span className="text-primary">${pendingPayment.fees}</span>
                  </div>
                </div>

                {/* Gateway trigger */}
                <div className="space-y-2.5">
                  <button
                    onClick={handlePayInvoice}
                    disabled={paying}
                    className="w-full py-3 bg-[#635BFF] hover:bg-[#5b53e8] text-white font-extrabold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-xs"
                  >
                    {paying ? 'Processing Stripe session...' : 'Simulate Stripe Checkout'}
                  </button>
                  <button
                    onClick={handlePayInvoice}
                    disabled={paying}
                    className="w-full py-3 bg-[#0F3C6D] hover:bg-[#0c2f57] text-white font-extrabold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-xs"
                  >
                    {paying ? 'Launching Razorpay modal...' : 'Simulate Razorpay Payment'}
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                  Your transaction is encrypted. By choosing a gateway, you authorize a mock reservation of this appointment slot.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Appointments;
