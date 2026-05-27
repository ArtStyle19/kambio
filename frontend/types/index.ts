export interface UserBasicOut {
  id: number;
  name: string;
  role: string;
  district: string;
  avatar_url: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  district: string;
}

export interface AuthOut {
  access_token: string;
  token_type: string;
  user: UserBasicOut;
}

export interface ReputationSummary {
  points: number;
  level: string;
  next_level_at: number | null;
  progress_to_next: number;
}

export interface BadgeOut {
  code: string;
  name: string;
  icon: string;
  description: string;
  awarded_at: string | null;
}

export interface UserMeOut {
  id: number;
  email: string;
  name: string;
  district: string;
  role: string;
  avatar_url: string | null;
  bio: string | null;
  is_public: boolean;
  reputation: ReputationSummary;
  badges: BadgeOut[];
}

export interface AuthorOut {
  id: number;
  name: string;
  avatar_url: string | null;
  reputation_points: number;
  level: string;
}

export interface PostOut {
  id: number;
  type: "PROBLEM" | "INITIATIVE" | "VOLUNTEER";
  title: string;
  description: string;
  image_url: string | null;
  district: string;
  location: string | null;
  status: "OPEN" | "IN_PROGRESS" | "DONE";
  support_count: number;
  participant_count: number;
  created_at: string;
  author: AuthorOut;
  is_participant: boolean;
  has_supported: boolean;
}

export interface PostCreateForm {
  type: "PROBLEM" | "INITIATIVE" | "VOLUNTEER";
  title: string;
  description: string;
  district: string;
  location?: string;
}

export interface OptionResult {
  id: number;
  text: string;
  votes: number;
  percentage: number;
}

export interface ProposalOut {
  id: number;
  title: string;
  description: string;
  district: string;
  deadline: string;
  status: string;
  total_votes: number;
  options: OptionResult[];
  author: AuthorOut;
  my_vote_option_id: number | null;
}

export interface ProposalCreate {
  title: string;
  description: string;
  district: string;
  deadline: string;
  options: string[];
}

export interface OpportunityOut {
  id: number;
  title: string;
  description: string;
  type: "CURSO" | "EVENTO" | "BENEFICIO";
  min_reputation: number;
  slots: number;
  slots_left: number;
  provider: string;
  image_url: string | null;
  status: "unlocked" | "locked" | "claimed";
  reason: string | null;
}

export interface ReputationEventOut {
  action: string;
  points: number;
  ref_type: string | null;
  ref_id: number | null;
  ref_title: string | null;
  created_at: string;
}

export interface ReputationMeOut {
  points: number;
  level: string;
  next_level_at: number | null;
  progress_to_next: number;
  badges: BadgeOut[];
  history: ReputationEventOut[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  name: string;
  district: string;
  avatar_url: string | null;
  points: number;
  level: string;
}

export interface LeaderboardOut {
  items: LeaderboardEntry[];
  period: string;
  district: string | null;
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export const LEVEL_COLORS: Record<string, string> = {
  Semilla: "bg-reputation-seed text-amber-800",
  Brote: "bg-reputation-brote text-emerald-800",
  Raíz: "bg-reputation-raiz text-blue-800",
  Tronco: "bg-reputation-tronco text-purple-800",
  Bosque: "bg-reputation-bosque text-red-800",
};

export const LEVEL_BG: Record<string, string> = {
  Semilla: "from-amber-400 to-amber-500",
  Brote: "from-emerald-400 to-emerald-500",
  Raíz: "from-blue-400 to-blue-500",
  Tronco: "from-purple-400 to-purple-500",
  Bosque: "from-red-400 to-red-500",
};

export const POST_TYPE_LABELS: Record<string, { label: string; icon: string }> = {
  PROBLEM: { label: "Problema", icon: "AlertTriangle" },
  INITIATIVE: { label: "Iniciativa", icon: "Lightbulb" },
  VOLUNTEER: { label: "Voluntariado", icon: "Heart" },
};

export const OPPORTUNITY_TYPE_LABELS: Record<string, string> = {
  CURSO: "Curso",
  EVENTO: "Evento",
  BENEFICIO: "Beneficio",
};

export interface ActivityItem {
  type: string;
  title: string;
  user_name: string;
  created_at: string;
}

export interface AdminStatsOut {
  total_users: number;
  total_posts: number;
  total_proposals: number;
  total_votes: number;
  total_opportunities_claimed: number;
  posts_by_type: Record<string, number>;
  users_by_district: Record<string, number>;
  recent_activity: ActivityItem[];
}

export const DISTRICTS = [
  "Miraflores",
  "Comas",
  "Villa El Salvador",
  "San Juan de Lurigancho",
  "San Isidro",
  "Barranco",
  "Surco",
  "La Molina",
  "San Borja",
  "Lince",
  "Jesús María",
  "Pueblo Libre",
  "Magdalena",
  "San Miguel",
  "Breña",
  "Rímac",
  "Cercado de Lima",
  "La Victoria",
  "El Agustino",
  "Santa Anita",
];
