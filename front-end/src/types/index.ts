export interface User {
  user_id: string;
  username: string;
  email: string;
  profile_picture_url: string | null;
  last_seen: string | null;
  status: 'online' | 'offline';
  role?: string;
  created_at: string;
  updated_at: string;
  setting?: UserSetting;
  participants?: Participant[];
  messages?: Message[];
  pivot?: {
    conversation_id?: string;
    user_id?: string;
    role: 'admin' | 'member';
  };
}

export interface UserSetting {
  id?: number;
  user_id: string;
  theme: 'light' | 'dark';
  language: 'en' | 'id';
  created_at?: string;
  updated_at?: string;
}

export interface Conversation {
  conversation_id: string;
  type: 'direct' | 'group';
  name: string | null;
  created_at: string;
  updated_at: string;
  latestMessage?: Message | null;
  latest_message?: Message | null;
  latestMessage_date?: string | null;
  participants?: Participant[];
  users?: User[];
  // computed on FE
  displayName?: string;
  displayAvatar?: string | null;
  unreadCount?: number;
}

export interface Participant {
  conversation_id: string;
  user_id: string;
  role: 'admin' | 'member';
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface Message {
  message_id: string;
  conversation_id: string;
  sender_id: string | null;
  content: string;
  type: 'text' | 'image' | 'video' | 'file' | 'audio' | 'system';
  is_read: boolean;
  is_edited: boolean;
  read_at: string | null;
  created_at: string;
  updated_at: string;
  user?: Pick<User, 'user_id' | 'username' | 'profile_picture_url'>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  next_cursor: string | null;
  next_page_url: string | null;
  prev_cursor: string | null;
  prev_page_url: string | null;
  per_page: number;
  path: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
}
