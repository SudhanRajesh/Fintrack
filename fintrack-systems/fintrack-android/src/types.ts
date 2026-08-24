export type ScreenType = 
  | 'login'
  | 'dashboard'
  | 'attendance_checkin'
  | 'tasks'
  | 'task_details'
  | 'complete_task'
  | 'mark_pending'
  | 'checkout'
  | 'profile';

export type TaskStatus = 'new' | 'in_progress' | 'pending' | 'completed';

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface TaskEvidence {
  id: string;
  url: string;
  caption?: string;
  timestamp: string;
}

export interface TaskItem {
  id: string; // e.g. TSK-8923
  accountId: string; // e.g. #ACC-8492-BX
  customerName: string;
  status: TaskStatus;
  priority: PriorityLevel;
  amountDue: number;
  currency: string; // '₹' or '$'
  amountCollected?: number;
  dueDate: string;
  completedAt?: string;
  phonePrimary: string;
  phoneSecondary?: string;
  address: string;
  landmark: string;
  district: string;
  notes?: string;
  evidence: TaskEvidence[];
  pendingReason?: string;
  pendingComment?: string;
  location: {
    lat: number;
    lng: number;
    accuracy: string;
    mapSnippetUrl?: string;
  };
}

export interface AttendanceRecord {
  isCheckedIn: boolean;
  checkInTime: string;
  checkInDate: string;
  checkOutTime?: string;
  workingDuration?: string;
  locationName: string;
  coordinates: {
    lat: string;
    lng: string;
  };
  accuracy: string;
}

export interface AgentProfile {
  name: string;
  employeeId: string;
  role: string;
  branch: string;
  zone: string;
  phone: string;
  email: string;
  avatarUrl: string;
  totalTasksToday: number;
  completedTasksToday: number;
  pendingTasksToday: number;
  distanceCoveredKm: number;
  gpsActive: boolean;
  lastSyncTime: string;
}
