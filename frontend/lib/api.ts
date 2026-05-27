import type {
  AdminStatsOut,
  AuthOut,
  BadgeOut,
  LeaderboardOut,
  LoginPayload,
  OpportunityOut,
  Page,
  PostCreateForm,
  PostOut,
  ProposalCreate,
  ProposalOut,
  RegisterPayload,
  ReputationMeOut,
  UserMeOut,
} from "@/types";

const TOKEN_KEY = "civicyouth_token";
const USER_KEY = "civicyouth_user";

export function setToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export function setStoredUser(user: UserMeOut) {
  if (typeof window !== "undefined") {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getStoredUser(): UserMeOut | null {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
  }
  return null;
}

const BASE_URL = "/api/v1";

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Error de red" }));
    throw new Error(
      (error as { detail?: string }).detail || `Error ${res.status}`,
    );
  }

  return res.json();
}

export const api = {
  auth: {
    register: (data: RegisterPayload) =>
      request<AuthOut>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    login: (data: LoginPayload) =>
      request<AuthOut>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    me: () => request<UserMeOut>("/auth/me"),
    updatePrivacy: (isPublic: boolean) =>
      request<{ is_public: boolean }>("/auth/me/privacy", {
        method: "PATCH",
        body: JSON.stringify({ is_public: isPublic }),
      }),
    accessLog: (page = 1, size = 20) =>
      request<{
        items: {
          partner_name: string;
          partner_tier: string;
          endpoint: string;
          result_status: string;
          queried_at: string;
        }[];
        total: number;
        page: number;
        size: number;
      }>(`/auth/me/access-log?page=${page}&size=${size}`),
  },
  posts: {
    list: (params?: {
      type?: string;
      district?: string;
      status?: string;
      page?: number;
      size?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params?.type) searchParams.set("type", params.type);
      if (params?.district) searchParams.set("district", params.district);
      if (params?.status) searchParams.set("status", params.status);
      if (params?.page) searchParams.set("page", String(params.page));
      if (params?.size) searchParams.set("size", String(params.size));
      const qs = searchParams.toString();
      return request<Page<PostOut>>(`/posts${qs ? `?${qs}` : ""}`);
    },
    getById: (id: number) => request<PostOut>(`/posts/${id}`),
    create: (data: PostCreateForm) =>
      request<PostOut>("/posts", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    join: (postId: number) =>
      request<{ participant_count: number; is_participant: boolean }>(
        `/posts/${postId}/join`,
        { method: "POST" },
      ),
    support: (postId: number) =>
      request<{ support_count: number; has_supported: boolean }>(
        `/posts/${postId}/support`,
        { method: "POST" },
      ),
  },
  reputation: {
    me: () => request<ReputationMeOut>("/reputation/me"),
    leaderboard: (params?: {
      district?: string;
      period?: string;
    }) => {
      const searchParams = new URLSearchParams();
      if (params?.district) searchParams.set("district", params.district);
      if (params?.period) searchParams.set("period", params.period);
      const qs = searchParams.toString();
      return request<LeaderboardOut>(`/reputation/leaderboard${qs ? `?${qs}` : ""}`);
    },
    userProfile: (userId: number) =>
      request<{
        id: number;
        name: string;
        district: string;
        avatar_url: string | null;
        bio: string | null;
        reputation: { points: number; level: string };
        badges: BadgeOut[];
      }>(`/reputation/users/${userId}`),
  },
  proposals: {
    list: (params?: {
      district?: string;
      status?: string;
      page?: number;
      size?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params?.district) searchParams.set("district", params.district);
      if (params?.status) searchParams.set("status", params.status);
      if (params?.page) searchParams.set("page", String(params.page));
      if (params?.size) searchParams.set("size", String(params.size));
      const qs = searchParams.toString();
      return request<Page<ProposalOut>>(`/proposals${qs ? `?${qs}` : ""}`);
    },
    create: (data: ProposalCreate) =>
      request<ProposalOut>("/proposals", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getById: (id: number) => request<ProposalOut>(`/proposals/${id}`),
    vote: (proposalId: number, optionId: number) =>
      request<ProposalOut>(`/proposals/${proposalId}/vote`, {
        method: "POST",
        body: JSON.stringify({ option_id: optionId }),
      }),
  },
  opportunities: {
    list: () => request<OpportunityOut[]>("/opportunities"),
    claim: (id: number) =>
      request<{ status: string; claimed_at: string; opportunity_id: number }>(
        `/opportunities/${id}/claim`,
        { method: "POST" },
      ),
  },
  admin: {
    stats: () => request<AdminStatsOut>("/admin/stats"),
  },
};
