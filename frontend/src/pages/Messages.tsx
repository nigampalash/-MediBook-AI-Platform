import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  MessageSquare,
  Bot,
  Send,
  Sparkles,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  User,
  Shield,
  Clock
} from 'lucide-react';

interface ChatMessageType {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ContactType {
  id: string;
  name: string;
  avatar: string;
  isAi: boolean;
  specialty?: string;
}

export const Messages: React.FC = () => {
  const { user } = useAuth();
  
  const [contacts, setContacts] = useState<ContactType[]>([]);
  const [selectedContact, setSelectedContact] = useState<ContactType | null>(null);
  
  // Message feeds per contact
  const [chatHistories, setChatHistories] = useState<Record<string, ChatMessageType[]>>({});
  const [inputVal, setInputVal] = useState('');
  const [sending, setSending] = useState(false);

  // Video Consultation Room Modal State
  const [telehealthOpen, setTelehealthOpen] = useState(false);
  const [videoActive, setVideoActive] = useState(true);
  const [audioActive, setAudioActive] = useState(true);
  const [screenShareActive, setScreenShareActive] = useState(false);
  const [callTimer, setCallTimer] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistories, selectedContact]);

  // Seeding contacts list
  useEffect(() => {
    const list: ContactType[] = [
      { id: 'ai-helper', name: 'Gemini AI Assistant', avatar: '🤖', isAi: true, specialty: 'Triage & Explanations' },
    ];

    if (user?.role === 'patient') {
      list.push(
        { id: 'doc-jenkins', name: 'Dr. Sarah Jenkins', avatar: '🩺', isAi: false, specialty: 'Cardiology' },
        { id: 'doc-vance', name: 'Dr. Marcus Vance', avatar: '🧸', isAi: false, specialty: 'Pediatrics' }
      );
    } else {
      list.push(
        { id: 'pat-doe', name: 'Jane Doe (Patient)', avatar: '👤', isAi: false, specialty: 'O+ blood group' }
      );
    }

    setContacts(list);
    setSelectedContact(list[0]);

    // Seed initial welcome messages
    setChatHistories({
      'ai-helper': [
        {
          role: 'assistant',
          content: 'Hello! I am your MediBook AI Assistant powered by Gemini. You can describe your symptoms, ask questions about medications, or request an explanation of your laboratory tests. How can I help you today?',
          timestamp: new Date(),
        },
      ],
      'doc-jenkins': [
        { role: 'assistant', content: 'Hello Jane, I reviewed your latest lipid panel. Everything looks mostly fine, but we will discuss adjustments during our call on Monday.', timestamp: new Date(Date.now() - 3600000) },
      ],
      'doc-vance': [
        { role: 'assistant', content: 'Hi Jane, the prescription of Amoxicillin has been updated on your profile. Please check if you have any questions.', timestamp: new Date(Date.now() - 7200000) },
      ],
      'pat-doe': [
        { role: 'user', content: 'Hello doctor, I uploaded my blood report. Please check it.', timestamp: new Date(Date.now() - 3600000) },
      ],
    });
  }, [user]);

  // Telehealth call timer
  useEffect(() => {
    let interval: any;
    if (telehealthOpen) {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      setCallTimer(0);
    }
    return () => clearInterval(interval);
  }, [telehealthOpen]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || !selectedContact) return;

    const userMsg: ChatMessageType = {
      role: 'user',
      content: inputVal,
      timestamp: new Date(),
    };

    const contactId = selectedContact.id;
    setChatHistories(prev => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), userMsg],
    }));
    setInputVal('');

    if (selectedContact.isAi) {
      setSending(true);
      try {
        const history = chatHistories[contactId] || [];
        const res = await axios.post('/api/ai/chatbot', {
          messages: history.map(m => ({ role: m.role, content: m.content })),
          userMessage: userMsg.content,
        });

        const assistantMsg: ChatMessageType = {
          role: 'assistant',
          content: res.data.answer,
          timestamp: new Date(),
        };

        setChatHistories(prev => ({
          ...prev,
          [contactId]: [...(prev[contactId] || []), assistantMsg],
        }));
      } catch (err) {
        console.warn('AI Chat API failed. Generating simulated fallback chat reply.');
        const simulatedReplies = [
          'I recommend scheduling a diagnostic checkup for a precise evaluation.',
          'Please complete any prescribed antibiotic rounds fully to avoid resistance bugs.',
          'Drink at least 2.5 liters of clean water daily to assist cellular processes.',
        ];
        const randomReply = simulatedReplies[Math.floor(Math.random() * simulatedReplies.length)];

        setTimeout(() => {
          setChatHistories(prev => ({
            ...prev,
            [contactId]: [
              ...(prev[contactId] || []),
              { role: 'assistant', content: `[Offline Assistant] ${randomReply}`, timestamp: new Date() },
            ],
          }));
        }, 800);
      } finally {
        setSending(false);
      }
    } else {
      // Simulate doctor auto-reply after 1.5s
      setTimeout(() => {
        setChatHistories(prev => ({
          ...prev,
          [contactId]: [
            ...(prev[contactId] || []),
            { role: 'assistant', content: 'Understood. I will review this shortly.', timestamp: new Date() },
          ],
        }));
      }, 1500);
    }
  };

  const currentMessages = selectedContact ? chatHistories[selectedContact.id] || [] : [];

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col md:flex-row gap-6 relative">
      {/* Left panel: Contacts List */}
      <div className="w-full md:w-64 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 flex flex-col h-full overflow-hidden">
        <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-3">Chats</h3>
        <div className="space-y-1 overflow-y-auto flex-1 pr-1">
          {contacts.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedContact(c)}
              className={`w-full p-3 rounded-xl border transition-all text-left flex items-center gap-3 ${
                selectedContact?.id === c.id
                  ? 'bg-primary/5 border-primary text-primary'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-lg">
                {c.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black truncate">{c.name}</p>
                <p className="text-[9px] text-slate-400 truncate">{c.specialty}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right panel: Chat Message Window */}
      <div className="flex-1 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col h-full overflow-hidden">
        {selectedContact ? (
          <>
            {/* Header panel */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/20">
              <div className="flex items-center gap-3">
                <div className="text-xl">{selectedContact.avatar}</div>
                <div>
                  <h4 className="text-xs font-black">{selectedContact.name}</h4>
                  <p className="text-[9px] text-slate-400 capitalize">{selectedContact.specialty}</p>
                </div>
              </div>
              
              {/* Telehealth video action */}
              {!selectedContact.isAi && (
                <button
                  onClick={() => setTelehealthOpen(true)}
                  className="px-3.5 py-1.5 bg-green-500 hover:bg-green-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Video size={14} />
                  <span>Launch Telehealth Room</span>
                </button>
              )}
            </div>

            {/* AI Warning Banner */}
            {selectedContact.isAi && (
              <div className="p-3 bg-cyan-500/10 border-b border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-[10px] flex items-center gap-2 font-medium">
                <Shield size={14} className="shrink-0" />
                <span>MediBook AI operates as triage advisory. Always verify diagnostics with a clinical specialist.</span>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-900/10">
              {currentMessages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] rounded-2xl p-4 text-xs font-medium leading-relaxed shadow-sm whitespace-pre-line ${
                      m.role === 'user'
                        ? 'bg-primary text-white rounded-tr-none'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60 rounded-tl-none'
                    }`}
                  >
                    {m.content}
                    <span
                      className={`text-[8px] mt-1.5 block text-right ${
                        m.role === 'user' ? 'text-white/60' : 'text-slate-400'
                      }`}
                    >
                      {m.timestamp.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-none p-3.5 flex items-center gap-2 text-xs text-slate-400 font-semibold">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    <span>Gemini is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder={selectedContact.isAi ? 'Ask symptom checker or consult questions...' : 'Type message...'}
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={!inputVal.trim() || sending}
                className="p-3 bg-primary hover:bg-primary-hover text-white rounded-xl shadow-md transition-all disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
            <MessageSquare size={48} className="text-slate-350" />
            <h4 className="font-bold text-sm">No Active Chat</h4>
            <p className="text-xs text-slate-400 max-w-xs">Select a clinician contact or the AI Assistant to launch a dialogue channel.</p>
          </div>
        )}
      </div>

      {/* Video Consultation Room Screen Modal */}
      <AnimatePresence>
        {telehealthOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950 backdrop-blur-md flex flex-col justify-between p-6 text-white"
          >
            {/* Call Header */}
            <div className="flex justify-between items-center z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 rounded-xl">
                  <Video className="text-green-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight">Telehealth Consulting Session</h3>
                  <p className="text-[10px] text-slate-400">Secure connection established • HIPAA Certified</p>
                </div>
              </div>

              {/* Call Timer */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/25 rounded-xl text-xs font-bold text-red-400">
                <Clock size={12} className="animate-pulse" />
                <span>{formatTimer(callTimer)}</span>
              </div>
            </div>

            {/* Video Streams Container */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 my-6 relative items-center justify-center">
              {/* Doctor stream */}
              <div className="bg-slate-900 rounded-3xl overflow-hidden h-full max-h-[380px] border border-slate-800 shadow-xl relative flex items-center justify-center">
                {videoActive ? (
                  <div className="w-full h-full bg-gradient-to-tr from-slate-800 to-slate-900 flex flex-col items-center justify-center">
                    <User size={80} className="text-slate-700 animate-pulse" />
                    <span className="text-xs text-slate-500 font-bold mt-2">Doctor Feed Stream</span>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <VideoOff size={48} className="text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-500 font-bold">Doctor video disabled</p>
                  </div>
                )}
                {/* Overlay Name Tag */}
                <span className="absolute bottom-4 left-4 px-3 py-1 bg-black/60 backdrop-blur text-[10px] rounded-lg font-bold">
                  {selectedContact?.name}
                </span>
              </div>

              {/* Patient stream */}
              <div className="bg-slate-900 rounded-3xl overflow-hidden h-full max-h-[380px] border border-slate-800 shadow-xl relative flex items-center justify-center">
                {audioActive ? (
                  <div className="w-full h-full bg-gradient-to-tr from-primary/10 to-accent/10 flex flex-col items-center justify-center">
                    <User size={80} className="text-primary/40 animate-pulse" />
                    <span className="text-xs text-slate-500 font-bold mt-2">Your Feed Stream</span>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <MicOff size={48} className="text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-500 font-bold">Your mic is muted</p>
                  </div>
                )}
                {/* Overlay Name Tag */}
                <span className="absolute bottom-4 left-4 px-3 py-1 bg-black/60 backdrop-blur text-[10px] rounded-lg font-bold">
                  Jane Doe (You)
                </span>
              </div>

              {/* Mock Screen Share overlay */}
              {screenShareActive && (
                <div className="absolute inset-0 bg-slate-900/90 rounded-3xl border-2 border-primary flex flex-col items-center justify-center space-y-3 z-20">
                  <Monitor size={48} className="text-primary animate-pulse" />
                  <p className="text-sm font-extrabold">Active Screen Sharing Mode</p>
                  <p className="text-xs text-slate-400 max-w-xs text-center">Your doctor is viewing a shared diagnostic lab report document.</p>
                </div>
              )}
            </div>

            {/* Controls Bar */}
            <div className="flex justify-center items-center gap-4 z-10">
              <button
                onClick={() => setVideoActive(!videoActive)}
                className={`p-4 rounded-full border transition-all ${
                  videoActive ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-red-500 border-red-500 hover:bg-red-600'
                }`}
                title={videoActive ? 'Mute Video' : 'Start Video'}
              >
                {videoActive ? <Video size={20} /> : <VideoOff size={20} />}
              </button>

              <button
                onClick={() => setAudioActive(!audioActive)}
                className={`p-4 rounded-full border transition-all ${
                  audioActive ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-red-500 border-red-500 hover:bg-red-600'
                }`}
                title={audioActive ? 'Mute Microphone' : 'Start Microphone'}
              >
                {audioActive ? <Mic size={20} /> : <MicOff size={20} />}
              </button>

              <button
                onClick={() => setScreenShareActive(!screenShareActive)}
                className={`p-4 rounded-full border transition-all ${
                  screenShareActive ? 'bg-primary border-primary hover:bg-primary-hover' : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
                }`}
                title="Share Screen"
              >
                <Monitor size={20} />
              </button>

              <button
                onClick={() => setTelehealthOpen(false)}
                className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-full border border-red-600 shadow-lg shadow-red-500/20"
                title="End Consultation"
              >
                <PhoneOff size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Messages;
