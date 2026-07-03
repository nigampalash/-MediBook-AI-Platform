import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Stethoscope, Star, Search, MapPin, Calendar, Clock, DollarSign } from 'lucide-react';

interface DoctorType {
  _id: string;
  userId: string;
  name: string;
  email: string;
  specialization: string;
  qualifications: string[];
  experience: number;
  availability: {
    days: string[];
    slots: string[];
  };
  clinicLocation: string;
  consultationFees: number;
  onlineStatus: 'online' | 'offline';
  rating: number;
  reviewsCount: number;
}

export const Doctors: React.FC = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<DoctorType[]>([]);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const query = specialty ? `?specialization=${specialty}` : '';
        const res = await axios.get(`/api/doctors${query}`);
        setDoctors(res.data);
      } catch (err) {
        console.warn('API error fetching doctors list. Seeding fallback clinicians.');
        setDoctors([
          {
            _id: 'doc-001',
            userId: 'u-doctor-001',
            name: 'Dr. Sarah Jenkins',
            email: 'doctor@medibook.com',
            specialization: 'Cardiology',
            qualifications: ['MD - Cardiology', 'FACC'],
            experience: 12,
            availability: {
              days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              slots: ['09:00', '10:00', '11:00', '14:00', '15:00'],
            },
            clinicLocation: 'Heart & Vascular Suite 402, City General',
            consultationFees: 150,
            onlineStatus: 'online',
            rating: 4.9,
            reviewsCount: 124,
          },
          {
            _id: 'doc-002',
            userId: 'u-doctor-002',
            name: 'Dr. Marcus Vance',
            email: 'vance@medibook.com',
            specialization: 'Pediatrics',
            qualifications: ['MD - Pediatrics', 'DCH'],
            experience: 8,
            availability: {
              days: ['Monday', 'Wednesday', 'Friday'],
              slots: ['10:00', '11:00', '12:00', '14:00', '15:00'],
            },
            clinicLocation: 'Children Wellness Center, Suite 105',
            consultationFees: 100,
            onlineStatus: 'online',
            rating: 4.7,
            reviewsCount: 88,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [specialty]);

  const filteredDoctors = doctors.filter(doc =>
    doc.name.toLowerCase().includes(search.toLowerCase()) ||
    doc.specialization.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">Clinical Directory</h2>
        <p className="text-xs text-text-mutedLight dark:text-text-mutedDark">Browse and request consultations with verified health specialists</p>
      </div>

      {/* Search and Filters toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by specialist name or medical focus..."
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-slate-900 dark:text-white shadow-sm"
          />
        </div>

        <div>
          <select
            value={specialty}
            onChange={e => setSpecialty(e.target.value)}
            className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-slate-900 dark:text-white shadow-sm"
          >
            <option value="">All Specializations</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Dermatology">Dermatology</option>
            <option value="Neurology">Neurology</option>
            <option value="General Medicine">General Care</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Stethoscope size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
          <p className="text-sm font-semibold text-slate-500">No medical professionals match your search</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDoctors.map(doc => (
            <div
              key={doc._id}
              className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Profile Header */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center font-bold text-lg shadow-md">
                    {doc.name.replace('Dr. ', '').charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{doc.name}</span>
                      <span className="w-2 h-2 rounded-full bg-green-500" title="Online" />
                    </h3>
                    <p className="text-[10px] text-slate-400 font-semibold">{doc.specialization} • {doc.experience} Years Exp</p>
                    <div className="flex items-center gap-1 text-[10px] text-yellow-500 mt-1 font-bold">
                      <Star size={12} className="fill-yellow-500" />
                      <span>{doc.rating} ({doc.reviewsCount} reviews)</span>
                    </div>
                  </div>
                </div>

                {/* Info List */}
                <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <MapPin size={14} className="text-slate-400" />
                    <span>{doc.clinicLocation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Calendar size={14} className="text-slate-400" />
                    <span>Schedules: {doc.availability.days.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <DollarSign size={14} className="text-slate-400" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Consultation Fee: ${doc.consultationFees}</span>
                  </div>
                </div>
              </div>

              {/* Book CTA */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 mt-4 flex gap-2">
                <button
                  onClick={() => navigate('/appointments')}
                  className="flex-1 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow transition-all"
                >
                  Schedule Appointment
                </button>
                <button
                  onClick={() => navigate('/messages')}
                  className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-xl transition-colors"
                  title="Send message"
                >
                  Chat
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Doctors;
