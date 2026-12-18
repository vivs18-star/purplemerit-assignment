"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export type AudienceTab = "fans" | "brands";

export interface CallRequest {
  id: string;
  audience: AudienceTab;
  name: string;
  handle: string;
  subtitle: string;
  memberSince: string;
  type: "Video" | "Voice";
  durationMin: number;
  price: number;
  respondIn: string;
  dateLabel: string;
  timeLabel: string;
  conflictNote?: string;
  message: string;
  initials: string;
  avatarBg?: string;
}

export interface UpcomingCall {
  id: string;
  audience: AudienceTab;
  name: string;
  initials: string;
  dayBadgeTop: string;
  dayBadgeNum: string;
  isToday?: boolean;
  timeRange: string;
  type: "Video" | "Voice";
  durationMin: number;
  price: number;
  startsIn?: string;
  joinState: "locked" | "open" | "started";
}

export interface DayAvailability {
  day: string;
  enabled: boolean;
  blocks: string[];
}

export interface UnavailableRange {
  id: string;
  monthLabel: string;
  daysLabel: string;
  note: string;
  fullSummary: string;
}

export interface PricingConfig {
  video15: number;
  video30: number;
  voice15: number;
  voice30: number;
  brandCallBase: number;
}

export interface UserProfile {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl?: string;
  isExistingAccount: boolean;
  isLoggedIn: boolean;
  hasCompletedSetup: boolean;
  websiteTheme: "light" | "warm" | "dark";
}

export interface AppState {
  profile: UserProfile;
  requests: CallRequest[];
  upcoming: UpcomingCall[];
  weeklyHours: DayAvailability[];
  unavailableDays: UnavailableRange[];
  timezone: string;
  bookingRules: {
    breakBetween: string;
    noticeBefore: string;
    bookAhead: string;
  };
  pricing: PricingConfig;
}

const DEFAULT_REQUESTS: CallRequest[] = [
  {
    id: "req-priya",
    audience: "fans",
    name: "Chloe Bennett",
    handle: "@chloe.wellness",
    subtitle: "First-time booking",
    memberSince: "Fan since Aug 2026",
    type: "Video",
    durationMin: 30,
    price: 1500,
    respondIn: "Respond in 22h",
    dateLabel: "Thu, Oct 8 · 4:00 – 4:30 PM",
    timeLabel: "Thu, Oct 8 · 4:00 – 4:30 PM EST",
    conflictNote: "1 other request for this time · the first one you accept gets the slot",
    message:
      "“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”",
    initials: "C",
  },
  {
    id: "req-rohan",
    audience: "fans",
    name: "Liam Carter",
    handle: "@liam.lifts",
    subtitle: "Booked 2 calls before",
    memberSince: "Fan since May 2026",
    type: "Voice",
    durationMin: 15,
    price: 800,
    respondIn: "Respond in 40h",
    dateLabel: "Fri, Oct 9 · 11:00 – 11:15 AM",
    timeLabel: "Fri, Oct 9 · 11:00 – 11:15 AM EST",
    message:
      "“Quick check-in on my recovery split and mobility warmups before next week.”",
    initials: "L",
  },
  {
    id: "req-zomato",
    audience: "brands",
    name: "HelloFresh",
    handle: "@hellofresh",
    subtitle: "Campaign collab · Q4 Launch",
    memberSince: "Verified Brand",
    type: "Video",
    durationMin: 30,
    price: 12000,
    respondIn: "Respond in 18h",
    dateLabel: "Fri, Oct 9 · 2:00 – 2:30 PM",
    timeLabel: "Fri, Oct 9 · 2:00 – 2:30 PM EST",
    message:
      "“We'd love to discuss a 2-reel campaign around healthy eating habits this October. Budget ₹45,000–₹60,000.”",
    initials: "H",
  },
];

const DEFAULT_UPCOMING: UpcomingCall[] = [
  {
    id: "up-kabir",
    audience: "fans",
    name: "Lucas Reed",
    initials: "L",
    dayBadgeTop: "TODAY",
    dayBadgeNum: "5",
    isToday: true,
    timeRange: "4:00 – 4:30 PM",
    type: "Video",
    durationMin: 30,
    price: 1500,
    startsIn: "Starts in 2h 15m",
    joinState: "locked",
  },
  {
    id: "up-ananya",
    audience: "fans",
    name: "Maya Lin",
    initials: "M",
    dayBadgeTop: "WED",
    dayBadgeNum: "7",
    timeRange: "6:00 – 6:15 PM",
    type: "Voice",
    durationMin: 15,
    price: 800,
    joinState: "locked",
  },
  {
    id: "up-meera",
    audience: "fans",
    name: "Sofia Alvarez",
    initials: "S",
    dayBadgeTop: "SAT",
    dayBadgeNum: "10",
    timeRange: "12:00 – 12:30 PM",
    type: "Video",
    durationMin: 30,
    price: 1500,
    joinState: "locked",
  },
  {
    id: "up-mamaearth",
    audience: "brands",
    name: "Glossier",
    initials: "G",
    dayBadgeTop: "THU",
    dayBadgeNum: "22",
    timeRange: "2:00 – 2:30 PM",
    type: "Video",
    durationMin: 30,
    price: 12000,
    joinState: "locked",
  },
];

const DEFAULT_WEEKLY_HOURS: DayAvailability[] = [
  { day: "Monday", enabled: true, blocks: ["10:00 AM – 1:00 PM", "3:00 – 6:00 PM"] },
  { day: "Tuesday", enabled: true, blocks: ["10:00 AM – 1:00 PM", "2:00 – 6:00 PM"] },
  { day: "Wednesday", enabled: true, blocks: ["10:00 AM – 6:00 PM"] },
  { day: "Thursday", enabled: true, blocks: ["11:00 AM – 1:00 PM", "2:00 – 6:00 PM"] },
  { day: "Friday", enabled: true, blocks: ["10:00 AM – 4:00 PM"] },
  { day: "Saturday", enabled: true, blocks: ["11:00 AM – 2:00 PM"] },
  { day: "Sunday", enabled: false, blocks: [] },
];

const DEFAULT_UNAVAILABLE: UnavailableRange[] = [
  {
    id: "unavail-1",
    monthLabel: "OCT",
    daysLabel: "15–18",
    note: "Travelling",
    fullSummary: "Thu, Oct 15 – Sun, Oct 18 · 4 days unavailable",
  },
];

const DEFAULT_STATE: AppState = {
  profile: {
    email: "elena@example.com",
    phone: "+1 (415) 555-0192",
    firstName: "Elena",
    lastName: "Vance",
    username: "elena",
    avatarUrl: "/assets/avatar-aanya.png",
    isExistingAccount: true,
    isLoggedIn: false,
    hasCompletedSetup: true,
    websiteTheme: "light",
  },
  requests: DEFAULT_REQUESTS,
  upcoming: DEFAULT_UPCOMING,
  weeklyHours: DEFAULT_WEEKLY_HOURS,
  unavailableDays: DEFAULT_UNAVAILABLE,
  timezone: "America/New_York (EST)",
  bookingRules: {
    breakBetween: "15 min",
    noticeBefore: "24 hours",
    bookAhead: "30 days ahead",
  },
  pricing: {
    video15: 900,
    video30: 1500,
    voice15: 800,
    voice30: 1200,
    brandCallBase: 12000,
  },
};

interface AppContextValue {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  updateProfile: (patch: Partial<UserProfile>) => void;
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
  cancelUpcoming: (id: string) => void;
  setNextCallJoinState: (joinState: "locked" | "open" | "started") => void;
  resetDemoState: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = "purplemerit_creators_app_v2";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) setState(JSON.parse(saved) as AppState);
      } catch {
        // ignore storage errors
      }
      hydratedRef.current = true;
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const acceptRequest = (id: string) => {
    setState((prev) => {
      const req = prev.requests.find((r) => r.id === id);
      if (!req) return prev;
      const newUpcoming: UpcomingCall = {
        id: `up-${req.id}`,
        audience: req.audience,
        name: req.name,
        initials: req.initials,
        dayBadgeTop: req.dateLabel.slice(0, 3).toUpperCase(),
        dayBadgeNum: req.dateLabel.match(/\d+/)?.[0] ?? "8",
        timeRange: req.dateLabel.split("·")[1]?.trim() ?? "4:00 – 4:30 PM",
        type: req.type,
        durationMin: req.durationMin,
        price: req.price,
        joinState: "locked",
      };
      return {
        ...prev,
        requests: prev.requests.filter((r) => r.id !== id),
        upcoming: [newUpcoming, ...prev.upcoming],
      };
    });
  };

  const declineRequest = (id: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.filter((r) => r.id !== id),
    }));
  };

  const cancelUpcoming = (id: string) => {
    setState((prev) => ({
      ...prev,
      upcoming: prev.upcoming.filter((u) => u.id !== id),
    }));
  };

  const setNextCallJoinState = (joinState: "locked" | "open" | "started") => {
    setState((prev) => ({
      ...prev,
      upcoming: prev.upcoming.map((u, idx) =>
        idx === 0 ? { ...u, joinState } : u
      ),
    }));
  };

  const resetDemoState = () => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        updateProfile,
        acceptRequest,
        declineRequest,
        cancelUpcoming,
        setNextCallJoinState,
        resetDemoState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be used inside AppProvider");
  return ctx;
}
