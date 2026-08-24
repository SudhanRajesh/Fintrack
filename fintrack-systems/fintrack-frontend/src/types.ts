export type TabType = 
  | 'dashboard' 
  | 'live-dashboard' 
  | 'live-tracking' 
  | 'campaigns'
  | 'users' 
  | 'tasks' 
  | 'reports' 
  | 'detailed-report';

export type ReportType = 'task-details' | 'gps-status' | 'attendance' | 'location' | 'trip-summary';

export type TaskStatus = 'New' | 'In Progress' | 'Pending' | 'Reassigned' | 'Completed';

export interface Campaign {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Paused';
  efficiency: number;
  createdAt: string;
}

export interface Task {
  id: string; // e.g. TRK-8822
  name: string;
  customer: string;
  customerPhone?: string;
  customerAddress?: string;
  customerLandmark?: string;
  campaign: string;
  amount: number;
  assignedUser: string;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  notes?: string;
  comments: Array<{
    id: string;
    author: string;
    avatarInitials: string;
    text: string;
    timestamp: string;
  }>;
  timeline: Array<{
    id: string;
    title: string;
    timestamp: string;
    isPrimary?: boolean;
  }>;
  evidencePhotos: string[];
}

export type UserRole = 'Field Agent' | 'Regional Manager' | 'Analyst' | 'Administrator';

export interface User {
  id: string;
  employeeId: string; // e.g. EMP-0492
  name: string;
  email: string;
  campaign: string;
  password?: string;
  role: UserRole;
  isActive: boolean;
  tasksCount: number;
  lastLocation: string;
  avatar?: string;
  avatarInitials: string;
  speedKmh?: number;
  heading?: string;
  batteryPercent?: number;
  batterySource?: 'device' | 'desktop-test';
  currentTaskTitle?: string;
  customerName?: string;
  lastGpsUpdate?: string;
  deviceUptime?: string;
  statusType: 'Active' | 'Visiting' | 'Overspeed' | 'GPS Delayed' | 'Offline';
  lat?: number;
  lng?: number;
}

export interface ActivityFeedItem {
  id: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  actor: string;
  action: string;
  target?: string;
  timeAgo: string;
  location?: string;
}

export interface OperationalLog {
  id: string;
  userId: string;
  campaign: string;
  vehicleId: string;
  dateTime: string;
  location: string;
  avgSpeedMph: number;
  speedKmh?: number;
  accuracy?: number;
  batteryPercent?: number;
  stopDurationMin: number;
  status: 'Normal' | 'Excessive Stop' | 'Speeding';
  signalStrength: 'Weak' | 'Strong' | 'Disconnected';
  latitude?: number;
  longitude?: number;
  recordedAt?: string;
  batterySource?: 'device' | 'desktop-test';
}
