import { Listing, User, Report } from './index';

export interface AdminStats {
  totalListings: number;
  pendingListings: number;
  approvedListings: number;
  rejectedListings: number;
  totalUsers: number;
  newUsersThisMonth: number;
  totalReports: number;
  unprocessedReports: number;
}

export interface ModerationAction {
  listingId: string;
  action: 'approve' | 'reject';
  reason?: string;
  adminId: string;
  timestamp: Date;
}

export interface UserModerationAction {
  userId: string;
  action: 'ban' | 'unban' | 'warn';
  reason: string;
  adminId: string;
  timestamp: Date;
  duration?: number; // in days for bans
}

export interface AdminActivity {
  id: string;
  adminId: string;
  action: string;
  targetType: 'listing' | 'user' | 'report' | 'taxonomy';
  targetId: string;
  details: Record<string, any>;
  timestamp: Date;
}

export interface TaxonomyUpdateRequest {
  category: 'cars' | 'motorcycles' | 'vans';
  makers: Record<string, string[]>;
}

export interface AdminDashboardData {
  stats: AdminStats;
  recentActivity: AdminActivity[];
  pendingListings: Listing[];
  recentReports: Report[];
}