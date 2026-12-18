"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { useAppState } from "@/lib/app-state";

const SECTION_META: Record<
  string,
  { title: string; subtitle: string; items: Array<{ label: string; detail: string }> }
> = {
  home: {
    title: "Home",
    subtitle: "Your creator overview and quick actions.",
    items: [
      { label: "Pending 1:1 Call Requests", detail: "Review and respond to fan & brand requests in Bookings." },
      { label: "Website Live", detail: "Your creator page is published and ready to share." },
    ],
  },
  messages: {
    title: "Messages",
    subtitle: "Direct messages from fans and brand partners.",
    items: [
      { label: "Priya Sharma (@priya.wellness)", detail: "Asked about morning habit coaching before Thursday's call." },
      { label: "Zomato Brand Team", detail: "Sent Q4 campaign brief for your 30-min collab call." },
    ],
  },
  analytics: {
    title: "Analytics",
    subtitle: "Track bookings, live streams, and audience growth.",
    items: [
      { label: "Total Bookings", detail: "1,000 (+12 from last week)" },
      { label: "Total Video Calls", detail: "1,000 (+12 from last week)" },
    ],
  },
  brands: {
    title: "Brands & Work",
    subtitle: "Active brand collaborations and inbound campaign inquiries.",
    items: [
      { label: "Zomato · Q4 Launch", detail: "Video call requested · ₹12,000" },
      { label: "Mamaearth · Upcoming Call", detail: "Thu, Oct 22 · 2:00 PM · Video" },
      { label: "Lenskart · AI Screened", detail: "Budget & timeline summary ready" },
    ],
  },
  "dm-automation": {
    title: "DM Automation",
    subtitle: "Automate replies and share your 1:1 booking link.",
    items: [
      { label: "Auto-reply with booking link", detail: "Active for Instagram DMs containing 'call' or 'collab'." },
    ],
  },
  scheduling: {
    title: "Scheduling Posts",
    subtitle: "Plan and queue upcoming posts for your feed.",
    items: [
      { label: "Sunday market haul", detail: "Published · Pinned on your website." },
    ],
  },
  wallet: {
    title: "Wallet & Earnings",
    subtitle: "Payouts from 1:1 calls and brand collaborations.",
    items: [
      { label: "Available Balance", detail: "₹15,800 ready for instant payout." },
      { label: "Escrow (Pending Requests)", detail: "₹2,300 held until you accept." },
    ],
  },
  learn: {
    title: "Learn & Earn",
    subtitle: "Creator guides, pricing tips, and growth playbooks.",
    items: [
      { label: "How to price 1:1 calls", detail: "Most creators start with ₹800 for 15-min voice and ₹1,500 for 30-min video." },
    ],
  },
};

function DashboardSectionContent() {
  const params = useParams<{ section: string }>();
  const { state } = useAppState();
  const key = params?.section || "home";
  const meta = SECTION_META[key] || SECTION_META.home;

  return (
    <div className="min-h-screen flex bg-white text-[#18171d] pt-14 md:pt-0">
      <Sidebar />

      <main className="flex-1 min-w-0 px-6 lg:px-10 py-8 flex flex-col gap-6 max-w-[1180px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-semibold text-[#18171d]">
              {meta.title}
            </h1>
            <p className="text-[14px] text-[#5f5f69] mt-1">{meta.subtitle}</p>
          </div>

          <Link
            href="/bookings"
            className="bg-[#18171d] text-white px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold hover:bg-[#2b2a33] transition"
          >
            Go to Bookings →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meta.items.map((item) => (
            <div
              key={item.label}
              className="border border-[#e2e0e6] rounded-[14px] p-5 bg-white flex flex-col gap-1.5"
            >
              <h2 className="text-[15px] font-semibold text-[#18171d]">
                {item.label}
              </h2>
              <p className="text-[13px] text-[#5f5f69]">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="border border-[#e2e0e6] rounded-[14px] p-5 bg-[#f5f6f9] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-semibold text-[#18171d]">
              Your creator page: creators.app/{state.profile.username || "aanya"}
            </p>
            <p className="text-[13px] text-[#5f5f69]">
              Manage your 1:1 call requests, weekly hours, and pricing in Bookings.
            </p>
          </div>
          <Link
            href="/bookings/availability"
            className="bg-white border border-[#e2e0e6] px-4 py-2 rounded-[10px] text-[13px] font-semibold text-[#18171d] hover:bg-[#fafaf8]"
          >
            Availability &amp; Pricing
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function DashboardSectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DashboardSectionContent />
    </Suspense>
  );
}
