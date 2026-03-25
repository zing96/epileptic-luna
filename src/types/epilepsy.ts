export interface SeizureNote {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  duration: string; // e.g. "2 minutes"
  type: string; // e.g. "Tonic-Clonic", "Absence", "Focal"
  triggers: string;
  notes: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string; // e.g. "500mg"
  frequency: string; // e.g. "BID", "TID", "QD"
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  sideEffects: string;
}

export const SEIZURE_TYPES = [
  "Tonic-Clonic",
  "Absence",
  "Focal Aware",
  "Focal Impaired Awareness",
  "Myoclonic",
  "Atonic",
  "Other",
] as const;

export const FREQUENCY_OPTIONS = [
  { value: "QD", label: "Once daily (QD)" },
  { value: "BID", label: "Twice daily (BID)" },
  { value: "TID", label: "Three times daily (TID)" },
  { value: "QID", label: "Four times daily (QID)" },
  { value: "PRN", label: "As needed (PRN)" },
] as const;
