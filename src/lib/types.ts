import type { ClaimType, Convention } from './rules';

export type CaseStatus = 'open' | 'notified' | 'claim_submitted' | 'negotiating' | 'recovered' | 'rejected' | 'closed';
export type Role = 'owner' | 'admin' | 'member';

export interface Organization {
  id: string;
  name: string;
  country: string;
  base_currency: string;
  sdr_rate: number | null;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  organization_id: string | null;
}

export interface ClaimCase {
  id: string;
  organization_id: string;
  reference: string;
  title: string;
  convention: Convention;
  claim_type: ClaimType;
  status: CaseStatus;
  customer_name: string | null;
  carrier_name: string | null;
  transport_doc: string | null;
  delivery_date: string | null;
  expected_delivery_date: string | null;
  takeover_date: string | null;
  aware_date: string | null;
  event_date: string | null;
  apparent: boolean | null;
  wilful_misconduct: boolean;
  weight_kg: number | null;
  packages: number | null;
  cargo_value: number | null;
  claimed_amount: number | null;
  recovered_amount: number | null;
  currency: string;
  notice_deadline: string | null;
  time_bar_date: string | null;
  limit_sdr: number | null;
  limit_amount: number | null;
  notes: string | null;
  next_follow_up: string | null;
  checklist: Record<string, boolean>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  case_id: string;
  amount: number;
  currency: string;
  received_on: string;
  payer: string | null;
  reference: string | null;
  created_at: string;
}

export interface Activity {
  id: string;
  case_id: string;
  kind: string;
  message: string;
  created_by: string | null;
  created_at: string;
}

export interface Letter {
  id: string;
  case_id: string;
  kind: string;
  recipient: string | null;
  subject: string;
  body: string;
  created_at: string;
}

export interface Member {
  user_id: string;
  full_name: string | null;
  email: string | null;
  role: Role;
  joined_at: string;
}
