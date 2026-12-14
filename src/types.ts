export type LocationMode = 'online' | 'local' | 'hybrid';

export type LookingForOption =
  | 'Co-builders'
  | 'Study group'
  | 'Local meetups'
  | 'Accountability'
  | 'Casual circles';

export type FeedTab = 'recommended' | 'groups' | 'peers' | 'meetups';
export type ActiveView = 'discover' | 'groups' | 'messages' | 'profile';

export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  city: string;
  timezone: string;
  role: string;
  activeStatus: string;
  interestTags: string[];
  lookingFor: LookingForOption[];
  connectionIntent: string;
  icebreakerPrompt: string;
  onboardingCompleted?: boolean;
}

export interface Group {
  id: string;
  title: string;
  description: string;
  category: LookingForOption;
  locationMode: LocationMode;
  city: string;
  tags: string[];
  memberIds: string[];
  createdAt: string;
  hostId: string;
  scheduleLabel: string;
  nextMeetupDate: string;
  meetupLocation: string;
  imageUrl?: string;
  imageAlt?: string;
  rsvpedMemberIds: string[];
}

export interface ThreadReply {
  id: string;
  postId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface ThreadPost {
  id: string;
  groupId: string;
  authorId: string;
  title: string;
  body: string;
  createdAt: string;
  replies: ThreadReply[];
}

export interface DirectMessage {
  id: string;
  senderId: string;
  recipientId: string;
  starterMessage: string;
  createdAt: string;
  read?: boolean;
}

export interface SafetyReport {
  id: string;
  targetType: 'user' | 'group' | 'post';
  targetId: string;
  targetLabel: string;
  reason: string;
  details: string;
  createdAt: string;
}

export interface MatchBreakdown {
  score: number; // 0 to 100
  sharedTags: string[];
  sharedLookingFor: LookingForOption[];
  locationCompatible: boolean;
}
