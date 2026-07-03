import * as bcrypt from 'bcryptjs';

// Types representing Mongoose schemas
export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'patient' | 'doctor' | 'hospital' | 'admin';
  mfaEnabled: boolean;
  status: 'active' | 'inactive';
  createdAt: Date;
}

export interface IDoctor {
  _id: string;
  userId: string;
  name: string;
  email: string;
  specialization: string;
  qualifications: string[];
  experience: number; // in years
  availability: {
    days: string[]; // ['Monday', 'Wednesday', 'Friday']
    slots: string[]; // ['09:00', '10:00', '11:00', '14:00', '15:00']
  };
  clinicLocation: string;
  consultationFees: number;
  onlineStatus: 'online' | 'offline';
  rating: number;
  reviewsCount: number;
}

export interface IPatient {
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

export interface IAppointment {
  _id: string;
  patientId: string; // Patient userId or Patient _id
  patientName: string;
  doctorId: string; // Doctor userId or Doctor _id
  doctorName: string;
  doctorSpecialty: string;
  hospitalName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  status: 'pending' | 'upcoming' | 'completed' | 'cancelled';
  consultationType: 'in-person' | 'video';
  notes?: string;
  paymentId?: string;
  createdAt: Date;
}

export interface IMedicalReport {
  _id: string;
  patientId: string;
  patientName: string;
  reportName: string;
  category: 'X-Ray' | 'Blood Test' | 'MRI' | 'CT Scan' | 'Prescription' | 'Other';
  fileUrl: string;
  uploadDate: string;
  diagnosis: string;
  aiSummary?: string;
}

export interface IPrescription {
  _id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  medications: Array<{
    name: string;
    dosage: string; // e.g., "500mg"
    frequency: string; // e.g., "Once daily"
    duration: string; // e.g., "7 days"
  }>;
  notes?: string;
  aiExplanation?: string;
}

export interface IPayment {
  _id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'refunded';
  gateway: 'stripe' | 'razorpay';
  paymentId: string;
  date: string;
}

export interface INotification {
  _id: string;
  userId: string;
  message: string;
  type: 'appointment' | 'payment' | 'medicine' | 'system';
  read: boolean;
  createdAt: Date;
}

export interface IReview {
  _id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
}

class DbMockService {
  public users: IUser[] = [];
  public doctors: IDoctor[] = [];
  public patients: IPatient[] = [];
  public appointments: IAppointment[] = [];
  public reports: IMedicalReport[] = [];
  public prescriptions: IPrescription[] = [];
  public payments: IPayment[] = [];
  public notifications: INotification[] = [];
  public reviews: IReview[] = [];

  constructor() {
    this.seedData();
  }

  private seedData() {
    const salt = bcrypt.genSaltSync(10);
    const defaultPasswordHash = bcrypt.hashSync('password123', salt);

    // 1. Seed Users
    const uPatient: IUser = {
      _id: 'u-patient-001',
      name: 'Jane Doe',
      email: 'patient@medibook.com',
      passwordHash: defaultPasswordHash,
      role: 'patient',
      mfaEnabled: false,
      status: 'active',
      createdAt: new Date('2026-01-10T10:00:00Z'),
    };

    const uDoctor1: IUser = {
      _id: 'u-doctor-001',
      name: 'Dr. Sarah Jenkins',
      email: 'doctor@medibook.com',
      passwordHash: defaultPasswordHash,
      role: 'doctor',
      mfaEnabled: false,
      status: 'active',
      createdAt: new Date('2026-01-11T10:00:00Z'),
    };

    const uDoctor2: IUser = {
      _id: 'u-doctor-002',
      name: 'Dr. Marcus Vance',
      email: 'vance@medibook.com',
      passwordHash: defaultPasswordHash,
      role: 'doctor',
      mfaEnabled: false,
      status: 'active',
      createdAt: new Date('2026-01-12T10:00:00Z'),
    };

    const uHospital: IUser = {
      _id: 'u-hospital-001',
      name: 'City General Staff',
      email: 'hospital@medibook.com',
      passwordHash: defaultPasswordHash,
      role: 'hospital',
      mfaEnabled: false,
      status: 'active',
      createdAt: new Date('2026-01-13T10:00:00Z'),
    };

    const uAdmin: IUser = {
      _id: 'u-admin-001',
      name: 'System Administrator',
      email: 'admin@medibook.com',
      passwordHash: defaultPasswordHash,
      role: 'admin',
      mfaEnabled: false,
      status: 'active',
      createdAt: new Date('2026-01-01T10:00:00Z'),
    };

    this.users.push(uPatient, uDoctor1, uDoctor2, uHospital, uAdmin);

    // 2. Seed Doctors
    const d1: IDoctor = {
      _id: 'doc-001',
      userId: 'u-doctor-001',
      name: 'Dr. Sarah Jenkins',
      email: 'doctor@medibook.com',
      specialization: 'Cardiology',
      qualifications: ['MD - Cardiology', 'FACC'],
      experience: 12,
      availability: {
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
      },
      clinicLocation: 'Heart & Vascular Suite 402, City General',
      consultationFees: 150,
      onlineStatus: 'online',
      rating: 4.9,
      reviewsCount: 124,
    };

    const d2: IDoctor = {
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
    };

    this.doctors.push(d1, d2);

    // 3. Seed Patients
    const p1: IPatient = {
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
    };

    this.patients.push(p1);

    // 4. Seed Appointments
    const app1: IAppointment = {
      _id: 'app-001',
      patientId: 'u-patient-001',
      patientName: 'Jane Doe',
      doctorId: 'u-doctor-001',
      doctorName: 'Dr. Sarah Jenkins',
      doctorSpecialty: 'Cardiology',
      hospitalName: 'City General Hospital',
      date: '2026-07-06', // Upcoming Monday
      timeSlot: '10:00',
      status: 'upcoming',
      consultationType: 'video',
      notes: 'Routine cardiovascular follow-up.',
      paymentId: 'pay-001',
      createdAt: new Date('2026-07-01T08:30:00Z'),
    };

    const app2: IAppointment = {
      _id: 'app-002',
      patientId: 'u-patient-001',
      patientName: 'Jane Doe',
      doctorId: 'u-doctor-002',
      doctorName: 'Dr. Marcus Vance',
      doctorSpecialty: 'Pediatrics',
      hospitalName: 'Children Wellness Center',
      date: '2026-07-01', // Completed
      timeSlot: '14:00',
      status: 'completed',
      consultationType: 'in-person',
      notes: 'Consultation for minor cough and checkup.',
      paymentId: 'pay-002',
      createdAt: new Date('2026-06-28T09:15:00Z'),
    };

    this.appointments.push(app1, app2);

    // 5. Seed Medical Reports
    const rep1: IMedicalReport = {
      _id: 'rep-001',
      patientId: 'u-patient-001',
      patientName: 'Jane Doe',
      reportName: 'Blood Lipid Panel',
      category: 'Blood Test',
      fileUrl: '/mock/files/lipid_panel_july_2026.pdf',
      uploadDate: '2026-07-01',
      diagnosis: 'Total cholesterol: 210 mg/dL, HDL: 52 mg/dL, LDL: 125 mg/dL. Slightly elevated total cholesterol.',
      aiSummary: 'The blood panel indicates a slightly elevated total cholesterol level (210 mg/dL, normal is under 200). Your HDL ("good" cholesterol) is within the optimal range at 52 mg/dL. LDL is at 125 mg/dL. Recommending a low-sodium, heart-healthy diet and active exercise for 30 minutes daily before rechecking in 3 months.',
    };

    this.reports.push(rep1);

    // 6. Seed Prescriptions
    const presc1: IPrescription = {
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
      aiExplanation: 'Amoxicillin is a penicillin-class antibiotic prescribed here to treat a suspected bacterial respiratory infection. Note: User profile indicates a penicillin allergy! Please check with your doctor immediately before taking this medication, as it may cause an allergic reaction. Cetirizine is an antihistamine used to relieve allergy symptoms like cough, runny nose, and sneezing.',
    };

    this.prescriptions.push(presc1);

    // 7. Seed Payments
    const pay1: IPayment = {
      _id: 'pay-001',
      appointmentId: 'app-001',
      patientId: 'u-patient-001',
      patientName: 'Jane Doe',
      amount: 150,
      currency: 'USD',
      status: 'paid',
      gateway: 'stripe',
      paymentId: 'ch_stripe_832194832948293',
      date: '2026-07-01',
    };

    const pay2: IPayment = {
      _id: 'pay-002',
      appointmentId: 'app-002',
      patientId: 'u-patient-001',
      patientName: 'Jane Doe',
      amount: 100,
      currency: 'USD',
      status: 'paid',
      gateway: 'razorpay',
      paymentId: 'pay_razorpay_942048102391039',
      date: '2026-06-28',
    };

    this.payments.push(pay1, pay2);

    // 8. Seed Notifications
    const n1: INotification = {
      _id: 'notif-001',
      userId: 'u-patient-001',
      message: 'Your video consultation with Dr. Sarah Jenkins is confirmed for Monday, July 6th at 10:00 AM.',
      type: 'appointment',
      read: false,
      createdAt: new Date('2026-07-01T08:31:00Z'),
    };

    const n2: INotification = {
      _id: 'notif-002',
      userId: 'u-patient-001',
      message: 'Invoice of $150 was successfully paid via Stripe.',
      type: 'payment',
      read: true,
      createdAt: new Date('2026-07-01T08:30:30Z'),
    };

    const n3: INotification = {
      _id: 'notif-003',
      userId: 'u-doctor-001',
      message: 'New video consultation booked by Jane Doe for July 6th at 10:00 AM.',
      type: 'appointment',
      read: false,
      createdAt: new Date('2026-07-01T08:31:00Z'),
    };

    this.notifications.push(n1, n2, n3);

    // 9. Seed Reviews
    const rev1: IReview = {
      _id: 'rev-001',
      doctorId: 'doc-001',
      patientId: 'u-patient-001',
      patientName: 'Jane Doe',
      rating: 5,
      comment: 'Excellent cardiologist! She explained everything clearly and put my mind at ease.',
      date: '2026-06-15',
    };

    this.reviews.push(rev1);
  }
}

export const dbMock = new DbMockService();
