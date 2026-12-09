import type { RSVPAttendance } from './guest';

export interface RSVPQuestion {
  id: string;
  label: string;
  type: 'text' | 'select' | 'textarea';
  required?: boolean;
  options?: Array<{ label: string; value: string }>;
}

export interface RSVPConfig {
  deadline: string;
  allowPlusOne: boolean;
  allowChildren: boolean;
  defaultReservedSeats: number;
  allowGuestMessage: boolean;
  intro: string;
  policyTitle: string;
  policyText: string;
  nameLabel: string;
  namePlaceholder: string;
  attendanceLabel: string;
  seatsLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  questions: RSVPQuestion[];
  confirmation: {
    accepted: string;
    declined: string;
  };
}

export interface RSVPResponse {
  guestId?: string;
  guestName: string;
  attendance: RSVPAttendance;
  guestCount: number;
  message?: string;
}
