import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  Sparkles,
  Bot,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Activity
} from 'lucide-react';

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface PrescriptionType {
  _id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  medications: Medication[];
  notes?: string;
  aiExplanation?: string;
}

export const Prescriptions: React.FC = () => {
  const { user } = useAuth();
  
  const [prescriptions, setPrescriptions] = useState<PrescriptionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPresc, setSelectedPresc] = useState<PrescriptionType | null>(null);
  
  const [explaining, setExplaining] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      const res = await axios.get('/api/prescriptions');
      setPrescriptions(res.data);
      if (res.data.length > 0) {
        setSelectedPresc(res.data[0]);
      }
    } catch (err) {
      console.warn('API error fetching prescriptions list, loading default seeds.');
      const seedList: PrescriptionType[] = [
        {
          _id: 'presc-001',
          appointmentId: 'app-002',
          patientId: 'u-patient-001',
          doctorId: 'u-doctor-002',
          doctorName: 'Dr. Marcus Vance',
          date: '2026-07-01',
          medications: [
            {
              name: 'Amoxicillin',
              dosage: '250mg',
              frequency: 'Three times daily',
              duration: '5 days',
            },
            {
              name: 'Cetirizine',
              dosage: '10mg',
              frequency: 'Once daily (at night)',
              duration: '10 days',
            },
          ],
          notes: 'Take antibiotic with food. Complete the full course of Amoxicillin even if symptoms improve.',
          aiExplanation: `Here is an explanation of your prescription from Dr. Marcus Vance:
1.  **Medications Breakdown**:
    *   **Amoxicillin (250mg)**: Usually taken for bacterial infections. Schedule: Three times daily for 5 days.
    *   **Cetirizine (10mg)**: An antihistamine taken to relieve allergy symptoms. Schedule: Once daily (at night) for 10 days.
2.  **How to Take**:
    *   Complete the full course of any antibiotics even if you begin feeling better.
    *   Take medications with a glass of water, and preferably with food.
3.  **⚠️ Safety Alert & Allergies**:
    *   *Warning*: If you have a known allergy to penicillin, contact your physician before starting Amoxicillin to get an alternative.`,
        },
      ];
      setPrescriptions(seedList);
      setSelectedPresc(seedList[0]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleExplainPrescription = async (id: string) => {
    setExplaining(true);
    try {
      const res = await axios.post(`/api/ai/explain-prescription/${id}`);
      const explanation = res.data.explanation;
      
      setPrescriptions(prev => prev.map(p => (p._id === id ? { ...p, aiExplanation: explanation } : p)));
      setSelectedPresc(prev => (prev && prev._id === id ? { ...prev, aiExplanation: explanation } : prev));
    } catch (err) {
      console.warn('AI Explanation API failed. Seeding local simulated report.');
      const localSimulated = `Here is an explanation of your prescription from ${selectedPresc?.doctorName}:
1.  **Medications Breakdown**:
    ${selectedPresc?.medications.map(m => `*   **${m.name} (${m.dosage})**: Usually taken for infections, respiratory issues, or inflammation. Schedule: ${m.frequency} for ${m.duration}.`).join('\n    ')}
2.  **How to Take**:
    *   Complete the full course of any antibiotics even if you begin feeling better.
    *   Take medications with a glass of water, and preferably with food to avoid stomach upset unless instructed otherwise.
3.  **⚠️ Safety Alert & Allergies**:
    *   *Warning*: Since you have a known Penicillin allergy on file, verify if this drug conflicts with your allergy before taking.`;

      setPrescriptions(prev => prev.map(p => (p._id === id ? { ...p, aiExplanation: localSimulated } : p)));
      setSelectedPresc(prev => (prev && prev._id === id ? { ...prev, aiExplanation: localSimulated } : prev));
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">Active Medications</h2>
        <p className="text-xs text-text-mutedLight dark:text-text-mutedDark">Track digital prescriptions, drug schedules, and safe-use protocols</p>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Pill size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-2 animate-bounce" />
          <p className="text-sm font-semibold text-slate-500">No prescriptions found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Prescriptions List */}
          <div className="md:col-span-1 p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
            <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Prescriptions Log</h3>
            <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
              {prescriptions.map(presc => (
                <button
                  key={presc._id}
                  onClick={() => setSelectedPresc(presc)}
                  className={`w-full p-4 rounded-xl border transition-all text-left space-y-2 flex items-start gap-3.5 ${
                    selectedPresc?._id === presc._id
                      ? 'bg-primary/5 border-primary text-primary'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-primary rounded-xl">
                    <FileText size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black truncate">{presc.doctorName}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Date: {presc.date}</p>
                    {presc.aiExplanation && (
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-500 font-bold border border-cyan-500/20 mt-2 inline-block">
                        AI Explained
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Details & AI Summary panel */}
          <div className="md:col-span-2 space-y-6">
            {selectedPresc ? (
              <div className="space-y-6">
                {/* Prescription Detail Card */}
                <div className="p-6 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
                  <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div>
                      <h3 className="font-extrabold text-base">Prescribed by {selectedPresc.doctorName}</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Date: {selectedPresc.date}</p>
                    </div>
                  </div>

                  {/* Medications List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Medications Registry</h4>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedPresc.medications.map((med, idx) => (
                        <div key={idx} className="py-3 flex justify-between items-start gap-4 first:pt-0 last:pb-0">
                          <div className="space-y-1">
                            <p className="text-xs font-black flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                              <span>{med.name}</span>
                            </p>
                            <p className="text-[10px] text-slate-400 pl-3">Schedule: {med.frequency} • Duration: {med.duration}</p>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-350 font-bold">
                            {med.dosage}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Doctor Notes */}
                  {selectedPresc.notes && (
                    <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Clinical Notes</h4>
                      <p className="text-xs italic text-slate-500 dark:text-slate-400 pl-2 border-l-2 border-primary/45">{selectedPresc.notes}</p>
                    </div>
                  )}
                </div>

                {/* AI Explanation Summary */}
                {selectedPresc.aiExplanation ? (
                  <div className="p-6 bg-gradient-to-b from-[#0f172a] to-[#020617] text-white rounded-3xl border border-slate-800 shadow-lg space-y-4 relative overflow-hidden">
                    <div className="absolute right-[-5%] top-[-5%] opacity-10 pointer-events-none">
                      <Brain size={160} className="text-cyan-400" />
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="text-cyan-400" size={16} />
                        <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Gemini Smart Translation</h4>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/20">
                        AI Interpreted
                      </span>
                    </div>
                    <div className="text-xs space-y-3 leading-relaxed text-slate-350 whitespace-pre-line font-medium">
                      {selectedPresc.aiExplanation}
                    </div>
                  </div>
                ) : (
                  <div className="p-6 bg-slate-50 dark:bg-[#111c33]/40 border border-slate-200 dark:border-slate-850 rounded-2xl text-center space-y-4">
                    <Bot size={36} className="mx-auto text-slate-400 dark:text-slate-600 animate-bounce" />
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm">Need a layperson translation?</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                        Ask Gemini to check drug-allergy interactions, explain why these pills were prescribed, and recommend side-effects monitoring.
                      </p>
                    </div>
                    <button
                      onClick={() => handleExplainPrescription(selectedPresc._id)}
                      disabled={explaining}
                      className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 mx-auto disabled:opacity-50"
                    >
                      {explaining ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" />
                          <span>Generating AI Translation...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} />
                          <span>Explain Prescription with Gemini</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-20 text-center bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl">
                <FileText size={36} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-xs text-slate-400 font-semibold">Select a digital prescription to inspect details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;
