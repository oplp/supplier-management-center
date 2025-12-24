import React from 'react';

export interface Document {
  id: number;
  name: string;
  size: string;
  type: string;
  docCategory: string;
  date: string;
  url: string;
  path: string;
}

export interface ScoringDetail {
  [key: string]: number;
}

export interface ScoringRecord {
  year: number | string;
  score: number;
  details: ScoringDetail;
  comment?: string;
  date: string;
}

export interface Supplier {
  id: string | number;
  code: string;
  name: string;
  entryDate: string;
  address: string;
  capital: string;
  nature: string;
  contact: string;
  contactTitle: string;
  phone: string;
  email: string;
  businessScope: string;
  mainService: string;
  category: string;
  status: 'active' | 'pending' | 'expired' | 'blacklisted';
  contractStart: string;
  contractEnd: string;
  rating: number;
  documents: Document[];
  isGroupSupplier: boolean;
  exitDate: string;
  exitReason: string;
  scoringHistory: ScoringRecord[];
  businessSegments: string[];
}

export interface AppUser {
  id: string | number;
  username: string;
  name: string;
  role: 'admin' | 'operator' | 'viewer';
  password?: string;
  created_at?: string;
}

export interface BusinessSegment {
  id: string;
  label: string;
  color: string;
  activeColor: string;
}

export interface DocCategory {
  id: string;
  label: string;
  subLabel?: string;
  required: boolean;
  icon: React.ReactNode;
  single: boolean;
}

export interface ScoringCriteriaItem {
  id: string;
  label: string;
  max: number;
}
