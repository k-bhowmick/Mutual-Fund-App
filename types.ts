export interface FundInfo {
  schemeCode: number;
  schemeName: string;
}

export interface NavHistoryPoint {
  date: string;
  nav: number;
}

export interface MutualFund {
  code: number;
  name: string;
  history: NavHistoryPoint[];
}

export type FundStatus = 'IDLE' | 'TRACKING' | 'HIT';
export type LoadingStatus = 'loading' | 'loaded' | 'error';

export interface TrackedFund extends MutualFund {
  docId: string; // Firestore document ID for easy updates/deletes
  currentNav: number;
  targetNav?: number;
  status: FundStatus;
  loadingStatus: LoadingStatus;
}

export type NotificationType = 'success' | 'error';

export interface NotificationState {
  message: string;
  type: NotificationType;
}

/**
 * Defines the structure of the fund data stored in Firestore.
 */
export interface StoredFund {
  code: number;
  targetNav?: number;
}