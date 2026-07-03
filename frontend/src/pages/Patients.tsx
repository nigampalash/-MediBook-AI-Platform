import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, AlertTriangle, ShieldCheck, Heart, Phone, ClipboardList, Briefcase } from 'lucide-react';

interface PatientType {
  _id: string;
  userId: string;
  name: string;
  email: string;
  medicalHistory: string[];
  allergies: string[];
  bloodGroup: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
}

export const Patients: React.FC = () => {
  const [patients, setPatients] = useState<PatientType[]>([]);
  const [selectedPat, setSelectedPat] = useState<PatientType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await axios.get('/api/patients');
        setPatients(res.data);
        if (res.data.length > 0) {
          setSelectedPat(res.data[0]);
        }
      } catch (err) {
        console.warn('API error fetching patient list, loading fallbacks.');
        const fallbackList: PatientType[] = [
          {
            _id: 'pat-001',
            userId: 'u-patient-001',
            name: 'Jane Doe',
            email: 'patient@medibook.com',
            medicalHistory: ['Hypertension diagnosed in 2024', 'Mild seasonal asthma'],
            allergies: ['Penicillin', 'Peanuts'],
            bloodGroup: 'O+',
            emergencyContact: {
              name: 'John Doe',
              relationship: 'Spouse',
              phone: '+1 (555) 123-4567',
            },
            insuranceProvider: 'Blue Cross Blue Shield',
            insurancePolicyNumber: 'BCBS-89382103',
          },
        ];
        setPatients(fallbackList);
        setSelectedPat(fallbackList[0]);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">Clinical Registry</h2>
        <p className="text-xs text-text-mutedLight dark:text-text-mutedDark">Access electronic health records, active allergies, and emergency contacts</p>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Patients list */}
        <div className="md:col-span-1 p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
          <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Patient Records</h3>
          <div className="space-y-2">
            {patients.map(p => (
              <button
                key={p._id}
                onClick={() => setSelectedPat(p)}
                className={`w-full p-4 rounded-xl border transition-all text-left flex items-center gap-3 ${
                  selectedPat?._id === p._id
                    ? 'bg-primary/5 border-primary text-primary'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold">
                  {p.name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-black">{p.name}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{p.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: EMR Details */}
        <div className="md:col-span-2 space-y-6">
          {selectedPat ? (
            <div className="space-y-6">
              {/* Summary Card */}
              <div className="p-6 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-800 dark:text-slate-100">{selectedPat.name}</h3>
                    <p className="text-xs text-slate-400">{selectedPat.email}</p>
                  </div>
                  <div className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full text-xs font-black border border-red-200 dark:border-red-900/20">
                    🩸 Blood Group: {selectedPat.bloodGroup}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  {/* Allergies */}
                  <div className="p-4 bg-red-50/50 dark:bg-red-950/10 border border-red-100/40 dark:border-red-900/20 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle size={12} /> Known Allergies
                    </span>
                    <ul className="text-xs space-y-1 list-disc list-inside font-semibold text-slate-700 dark:text-slate-300">
                      {selectedPat.allergies.length === 0 ? (
                        <p className="text-slate-400 italic">No known allergies</p>
                      ) : (
                        selectedPat.allergies.map(a => <li key={a}>{a}</li>)
                      )}
                    </ul>
                  </div>

                  {/* Emergency Contact */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Phone size={12} /> Emergency Contact
                    </span>
                    <div className="text-xs space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                      <p>Name: {selectedPat.emergencyContact.name}</p>
                      <p>Relation: {selectedPat.emergencyContact.relationship}</p>
                      <p>Phone: {selectedPat.emergencyContact.phone}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medical History & Insurance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Timeline */}
                <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
                  <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ClipboardList size={14} /> Medical History Log
                  </h3>
                  <div className="space-y-3 relative border-l border-slate-100 dark:border-slate-800 pl-4 ml-1">
                    {selectedPat.medicalHistory.map((h, idx) => (
                      <div key={idx} className="relative">
                        {/* Dot indicator */}
                        <span className="absolute left-[-20.5px] top-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-white dark:border-slate-900" />
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">{h}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Insurance details */}
                <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
                  <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase size={14} /> Insurance Coverage
                  </h3>
                  {selectedPat.insuranceProvider ? (
                    <div className="p-4 bg-gradient-to-tr from-primary/5 to-accent/5 rounded-2xl border border-primary/10 space-y-2 text-xs font-semibold">
                      <p className="text-slate-500">Provider</p>
                      <p className="text-sm font-black text-slate-800 dark:text-slate-100">{selectedPat.insuranceProvider}</p>
                      <p className="text-slate-500 mt-2">Policy Number</p>
                      <p className="font-mono text-slate-700 dark:text-slate-300">{selectedPat.insurancePolicyNumber}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No insurance information logged.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl">
              <User size={36} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
              <p className="text-xs text-slate-400 font-semibold">Select a patient to inspect their health records</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Patients;
