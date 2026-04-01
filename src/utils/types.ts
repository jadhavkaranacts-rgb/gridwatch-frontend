export interface User {
  id: number;
  name: string;
  email: string;
  role: 'operator' | 'supervisor';
  zone_id?: number | null;
}

export interface DecodedToken {
  id: number;
  name: string;
  email: string;
  role: 'operator' | 'supervisor';
  zone_id?: number | null;
  iat: number;
  exp: number;
}

export interface Alert {
  id: number;
  sensor_id: number;
  anomaly_id: number;
  status: 'open' | 'acknowledged' | 'resolved';
  is_suppressed: boolean;
  assigned_to?: number;
  created_at: string;
  updated_at: string;
  severity: 'warning' | 'critical';
}

export interface Sensor {
  id: number;
  name: string;
  zone_id: number;
  status: 'healthy' | 'warning' | 'critical' | 'silent';
  last_reading_time?: string;
  created_at: string;
}

export interface Reading {
  id: number;
  sensor_id: number;
  timestamp: string;
  voltage: number;
  current: number;
  temperature: number;
  status_code: string;
  created_at: string;
}

export interface Anomaly {
  id: number;
  sensor_id: number;
  reading_id?: number;
  rule_type: 'A' | 'B' | 'C';
  severity: 'warning' | 'critical';
  message: string;
  created_at: string;
}