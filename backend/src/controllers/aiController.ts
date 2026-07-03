import { Request, Response } from 'express';
import { generateText } from '../config/gemini';
import { Prescription } from '../models/Prescription';
import { Patient } from '../models/Patient';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const checkSymptoms = async (req: Request, res: Response) => {
  const { symptoms, severity, duration } = req.body;

  if (!symptoms) {
    return res.status(400).json({ message: 'Symptoms list is required' });
  }

  try {
    const prompt = `You are a helpful healthcare triage AI. A patient is reporting these symptoms:
    Symptoms: ${symptoms}
    Severity: ${severity || 'Not specified'}
    Duration: ${duration || 'Not specified'}

    Please provide:
    1. Potential non-emergency conditions that match (clearly stating these are possibilities, not diagnoses).
    2. Recommendations on which medical specialty they should book an appointment with (e.g. Cardiologist, Dermatologist, General Practitioner).
    3. Practical home care tips.
    4. Clear advice on red flag symptoms that mean they should seek immediate emergency care.
    5. Always conclude with a prominent disclaimer that this does not substitute for clinical advice.`;

    const fallbackResponse = `**AI Symptom Analysis Summary**:
*   **Observations**: You described having: "${symptoms}" (Severity: ${severity || 'mild/moderate'}, Duration: ${duration || 'recent'}).
*   **Recommended Specialty**: General Practitioner (GP) for initial evaluation, or a specialist depending on details.
*   **General Care Guidelines**:
    *   Stay well-rested and drink plenty of fluids (water, warm herbal teas).
    *   Avoid heavy, spicy, or fried meals if you have digestive discomfort.
    *   Monitor temperature and symptoms twice daily.
*   **⚠️ Red Flags (Seek Immediate Emergency Care)**: If you experience shortness of breath, severe chest pressure, sudden dizziness, or a high fever above 103°F (39.4°C), please visit the nearest emergency room immediately.
*   **Disclaimer**: This analysis is for educational purposes. It is not a formal diagnosis. Please consult a qualified doctor.`;

    const result = await generateText(prompt, fallbackResponse);

    return res.json({
      message: 'Symptom analysis complete',
      analysis: result,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Symptom analysis failed', error: error.message });
  }
};

export const explainPrescription = async (req: Request, res: Response) => {
  const { id } = req.params;
  const reqUser = (req as AuthenticatedRequest).user;

  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const prescription = await Prescription.findById(id);
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    const patient = await Patient.findOne({ userId: prescription.patientId });
    const allergiesText = patient?.allergies.join(', ') || 'No known allergies';

    const medsList = prescription.medications.map((m: any) => `${m.name} (${m.dosage}) - Frequency: ${m.frequency}, Duration: ${m.duration}`).join('\n');

    const prompt = `You are a clinical AI pharmacist. Explain this digital prescription to the patient in simple terms.
    Doctor: ${prescription.doctorName}
    Date: ${prescription.date}
    Medications:
    ${medsList}
    
    Patient Allergies: ${allergiesText}
    
    Please explain:
    1. What each medication does and why it was likely prescribed.
    2. Instructions on how to take them (with food, at night, etc.).
    3. Crucial safety warnings, especially checking if any of the prescribed medications conflict with their allergies: "${allergiesText}".
    4. Standard side effects to expect, and which side effects require stopping the medication.
    5. Always state that they should confirm with a pharmacist or doctor.`;

    const fallbackResponse = `Here is an explanation of your prescription from ${prescription.doctorName}:
1.  **Medications Breakdown**:
    ${prescription.medications.map((m: any) => `*   **${m.name} (${m.dosage})**: Usually taken for infections, respiratory issues, or inflammation. Schedule: ${m.frequency} for ${m.duration}.`).join('\n    ')}
2.  **How to Take**:
    *   Complete the full course of any antibiotics even if you begin feeling better.
    *   Take medications with a glass of water, and preferably with food to avoid stomach upset unless instructed otherwise.
3.  **⚠️ Safety Alert & Allergies**:
    *   Your profile lists: **${allergiesText}**. 
    *   *Warning*: If you have a known allergy to penicillin and are prescribed penicillin-class drugs (e.g. Amoxicillin), contact your physician before starting to get an alternative.
4.  **Side Effects**:
    *   Common: Mild fatigue, dry mouth, or mild stomach upset.
    *   Severe: Rash, hives, or swelling. Stop taking and consult your doctor immediately.`;

    const explanation = await generateText(prompt, fallbackResponse);

    // Save explanation in DB
    await Prescription.findByIdAndUpdate(id, { aiExplanation: explanation });

    return res.json({
      message: 'Prescription explanation complete',
      explanation,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to explain prescription', error: error.message });
  }
};

export const chatbot = async (req: Request, res: Response) => {
  const { messages, userMessage } = req.body;

  if (!userMessage) {
    return res.status(400).json({ message: 'User message is required' });
  }

  try {
    const historyContext = messages
      ? messages.slice(-5).map((m: any) => `${m.role === 'user' ? 'Patient' : 'Assistant'}: ${m.content}`).join('\n')
      : '';

    const prompt = `You are "MediBook AI Helper", a helpful, empathetic, and professional healthcare virtual assistant. 
    You assist patients with bookings, medical questions, health advice, and explaining clinical concepts.
    You do NOT give formal diagnoses, write prescriptions, or claim to be a practicing doctor.
    
    Conversation History:
    ${historyContext}
    
    Patient: ${userMessage}
    
    Assistant:`;

    const fallbackResponse = `Hello! I am your MediBook AI Helper. 
Regarding your inquiry: I recommend checking our "Explore Doctors" panel to book a consultation with one of our specialized cardiologists or general physicians. If you are experiencing mild symptoms, make sure to drink plenty of fluids and get rest. 
What other questions can I help you with today?`;

    const answer = await generateText(prompt, fallbackResponse);

    return res.json({
      answer,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Chatbot query failed', error: error.message });
  }
};
