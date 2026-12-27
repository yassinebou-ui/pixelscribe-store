import { Design } from '../types';

const OWNER_SESSION_KEY = 'nahtas_owner_session_v1';
const OWNER_DOMAIN = 'https://www.nahtas.com';
const OWNER_EMAIL = (
  import.meta.env.VITE_OWNER_EMAIL || 'yassinatyassine@gmail.com'
)
  .trim()
  .toLowerCase();
const OWNER_PASSCODE = import.meta.env.VITE_OWNER_PASSCODE || '199696N';

export interface OwnerSession {
  unlocked: boolean;
  email: string;
  domain: string;
  updatedAt: number;
}

export interface OwnerOrderSummary {
  id: string;
  customer_email: string;
  total_cents: number;
  status: string;
  created_at: string;
  items_count: number;
}

export interface OwnerReviewItem {
  id: string;
  design_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
  hidden?: boolean;
}

export const ownerService = {
  getSession(): OwnerSession {
    try {
      const raw = localStorage.getItem(OWNER_SESSION_KEY);
      if (!raw) {
        return { unlocked: false, email: '', domain: OWNER_DOMAIN, updatedAt: 0 };
      }
      const parsed = JSON.parse(raw) as Partial<OwnerSession>;
      return {
        unlocked: Boolean(parsed.unlocked),
        email: parsed.email || '',
        domain: parsed.domain || OWNER_DOMAIN,
        updatedAt: parsed.updatedAt || 0,
      };
    } catch {
      return { unlocked: false, email: '', domain: OWNER_DOMAIN, updatedAt: 0 };
    }
  },

  saveSession(session: OwnerSession): void {
    try {
      localStorage.setItem(OWNER_SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore storage errors
    }
  },

  async loginOwner(email: string, passcode: string): Promise<OwnerSession> {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== OWNER_EMAIL || passcode !== OWNER_PASSCODE) {
      throw new Error('INVALID_OWNER_CREDENTIALS');
    }

    const session: OwnerSession = {
      unlocked: true,
      email: normalizedEmail,
      domain: OWNER_DOMAIN,
      updatedAt: Date.now(),
    };
    this.saveSession(session);
    return session;
  },

  logoutOwner(): void {
    this.saveSession({
      unlocked: false,
      email: '',
      domain: OWNER_DOMAIN,
      updatedAt: Date.now(),
    });
  },

  async createDesign<T extends Design>(
    current: T[],
    input: Omit<Design, 'id' | 'created_at'>
  ): Promise<T[]> {
    const created = {
      ...input,
      id: `design-${Date.now()}`,
      created_at: new Date().toISOString(),
    } as T;
    return [created, ...current];
  },

  async updateDesignMedia<T extends Design>(
    current: T[],
    id: string,
    patch: Partial<Pick<Design, 'image_url' | 'file_name'>> & { preview_url?: string }
  ): Promise<T[]> {
    return current.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            image_url: patch.preview_url || patch.image_url || item.image_url,
          }
        : item
    );
  },

  async deleteDesign<T extends Design>(current: T[], id: string): Promise<T[]> {
    return current.filter((item) => item.id !== id);
  },

  async toggleReviewVisibility(
    reviews: OwnerReviewItem[],
    reviewId: string
  ): Promise<OwnerReviewItem[]> {
    return reviews.map((rev) =>
      rev.id === reviewId ? { ...rev, hidden: !rev.hidden } : rev
    );
  },
};