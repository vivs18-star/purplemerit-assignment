"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { AudienceTab, CallRequest, UpcomingCall, useAppState } from "@/lib/app-state";

const DECLINE_REASONS = [
  "Busy at that time",
  "Not something I offer",
  "Fully booked this week",
  "Other",
];

export default function BookingsPage() {
  const {
    state,
    updateProfile,
    acceptRequest,
    declineRequest,
    cancelUpcoming,
    setNextCallJoinState,
  } = useAppState();

  const [audience, setAudience] = useState<AudienceTab>("fans");
  const [selectedRequest, setSelectedRequest] = useState<CallRequest | null>(null);
  const [decliningRequest, setDecliningRequest] = useState<CallRequest | null>(null);
  const [declineReason, setDeclineReason] = useState<string>("Busy at that time");
  const [declineMessage, setDeclineMessage] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);
  const [moreMenuId, setMoreMenuId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showPastCalls, setShowPastCalls] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (decliningRequest) {
        setDecliningRequest(null);
      } else if (selectedRequest) {
        setSelectedRequest(null);
      } else if (moreMenuId) {
        setMoreMenuId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [decliningRequest, selectedRequest, moreMenuId]);

  const filteredRequests = state.requests.filter((r) => r.audience === audience);
  const filteredUpcoming = state.upcoming.filter((u) => u.audience === audience);
  const nextCall = state.upcoming[0];

  const handleAccept = (req: CallRequest) => {
    acceptRequest(req.id);
    if (selectedRequest?.id === req.id) setSelectedRequest(null);
    showToast(`${req.name} accepted · added to Upcoming calls`);
  };

  const handleConfirmDecline = () => {
    if (!decliningRequest) return;
    const req = decliningRequest;
    declineRequest(req.id);
    setDecliningRequest(null);
    if (selectedRequest?.id === req.id) setSelectedRequest(null);
    setDeclineMessage("");
    showToast(
      `${req.name} declined · ₹${req.price.toLocaleString("en-IN")} refunded automatically`
    );
  };

  return (
    <div className="min-h-screen flex bg-white text-[#18171d] pt-14 md:pt-0">
      <Sidebar />

      <main className="flex-1 min-w-0 px-6 lg:px-10 py-8 flex flex-col gap-8 max-w-[1180px]">
        {!state.profile.hasCompletedSetup ? (
          /* C0 (alt) — Bookings: First-time intro */
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-[24px] font-semibold text-[#18171d]">Bookings</h1>
              <p className="text-[14px] text-[#5f5f69]">
                Manage 1:1 call requests from fans and brands, and your upcoming calls.
              </p>
            </div>

            <section className="bg-[#18171d] rounded-[24px] px-8 lg:px-14 py-12 flex flex-col lg:flex-row items-center gap-10 overflow-hidden">
              <div className="flex-1 flex flex-col items-start gap-[18px]">
                <span className="text-[12px] font-semibold tracking-[2px] text-[#aaa8b4]">
                  BOOKINGS · 1:1 CALLS
                </span>
                <h2 className="text-[34px] lg:text-[38px] font-semibold leading-[44px] lg:leading-[46px] text-white">
                  Get paid for your time,
                  <br />
                  and let brands come to you
                </h2>
                <p className="text-[16px] leading-[25px] text-[#c8c7d0] max-w-[520px]">
                  Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <Link
                    href="/bookings/availability"
                    onClick={() => updateProfile({ hasCompletedSetup: true })}
                    className="bg-white text-[#18171d] px-[22px] py-[14px] rounded-[12px] text-[15px] font-semibold inline-flex items-center gap-2 hover:bg-[#f5f6f9] transition"
                  >
                    <span>Set up bookings</span>
                    <span>↗</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => updateProfile({ hasCompletedSetup: true })}
                    className="text-[14px] font-medium text-[#c8c7d0] hover:text-white px-3 py-2 cursor-pointer"
                  >
                    Skip to dashboard →
                  </button>
                </div>
                <p className="text-[13px] text-[#9695a0]">
                  Takes about 3 minutes. Nothing goes live until you share your link.
                </p>
              </div>

              {/* Visual preview */}
              <div className="relative w-[340px] h-[280px] shrink-0 flex items-center justify-center">
                <div className="absolute size-[320px] rounded-full border border-white/10" />
                <div className="absolute size-[230px] rounded-full border border-white/10" />
                <div className="absolute size-[140px] rounded-full border border-white/15" />

                <div className="relative z-10 rotate-3 bg-white rounded-[14px] p-4 w-[260px] shadow-[0px_8px_12px_#00000040] flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <div className="size-6 rounded-full bg-[#f5f6f9] text-[#353241] text-[9px] font-semibold flex items-center justify-center">
                      P
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[#18171d] truncate">
                        Chloe Bennett
                      </p>
                      <p className="text-[11px] text-[#5f5f69]">
                        Video · 30 min · Thu 4:00 PM
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#18171d]">
                      ₹1,500
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="border border-[#e2e0e6] rounded-[10px] py-2 text-center text-[13px] font-semibold text-[#18171d]">
                      Decline
                    </div>
                    <div className="bg-[#18171d] rounded-[10px] py-2 text-center text-[13px] font-semibold text-white">
                      Accept
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-7 right-0 z-20 bg-white rounded-full px-3 py-1.5 shadow-[0px_8px_12px_#00000033] text-[11px] font-semibold text-[#18171d] flex items-center gap-1.5">
                  <span>🤝</span>
                  <span>Nike wants a collab call</span>
                </div>
              </div>
            </section>

            <section className="border border-[#e2e0e6] rounded-[20px] overflow-hidden">
              <div className="border-b border-[#e2e0e6] px-7 py-[18px] flex items-center gap-3">
                <span className="text-[12px] font-semibold tracking-[1.6px] text-[#5f5f69]">
                  GET STARTED · 2 STEPS
                </span>
                <div className="flex-1" />
                <div className="flex items-center gap-1">
                  <span className="w-7 h-1 rounded-[2px] bg-[#e2e0e6]" />
                  <span className="w-7 h-1 rounded-[2px] bg-[#e2e0e6]" />
                </div>
                <span className="text-[12px] font-medium text-[#5f5f69]">0 of 2 done</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="p-7 border-b md:border-b-0 md:border-r border-[#e2e0e6] flex flex-col items-start gap-2.5">
                  <div className="size-[30px] rounded-[8px] bg-[#f5f6f9] text-[#353241] text-[13px] font-semibold flex items-center justify-center">
                    1
                  </div>
                  <h3 className="text-[17px] font-semibold text-[#18171d]">
                    Set your hours &amp; prices
                  </h3>
                  <p className="text-[14px] leading-[21px] text-[#5f5f69]">
                    Pick when people can book you and what each call costs — all on one page.
                  </p>
                  <Link
                    href="/bookings/availability"
                    onClick={() => updateProfile({ hasCompletedSetup: true })}
                    className="mt-1 bg-[#18171d] text-white px-3.5 py-2 rounded-[10px] text-[13px] font-semibold hover:bg-[#2b2a33] transition"
                  >
                    Set hours &amp; prices
                  </Link>
                </div>

                <div className="p-7 flex flex-col items-start gap-2.5">
                  <div className="size-[30px] rounded-[8px] bg-[#f5f6f9] text-[#353241] text-[13px] font-semibold flex items-center justify-center">
                    2
                  </div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[17px] font-semibold text-[#18171d]">
                      Let AI take brand calls
                    </h3>
                    <span className="bg-[#f5f6f9] text-[#353241] text-[11px] font-medium px-2.5 py-1 rounded-full">
                      Optional
                    </span>
                  </div>
                  <p className="text-[14px] leading-[21px] text-[#5f5f69]">
                    Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
                  </p>
                </div>
              </div>
            </section>
          </>
        ) : (
          /* C1 — Calls: Landing (Fans / Brands) */
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <h1 className="text-[24px] font-semibold text-[#18171d]">Bookings</h1>
                <p className="text-[14px] text-[#5f5f69]">
                  Manage 1:1 call requests from fans and brands, and your upcoming calls.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/bookings/availability"
                  className="bg-white border border-[#e2e0e6] px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold text-[#18171d] hover:bg-[#fafaf8] transition inline-flex items-center gap-2"
                >
                  <span>📅</span>
                  <span>Manage availability &amp; Pricing</span>
                </Link>
              </div>
            </div>

            {/* 4 KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-[#ededed]">
              {[
                { label: "Total live streams", value: "1,000" },
                { label: "Total video calls", value: "1,000" },
                { label: "Total audio calls", value: "1,000" },
                { label: "Total bookings", value: "1,000" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-[#ededed] rounded-[7px] p-2.5 pb-4 flex flex-col gap-4"
                >
                  <div className="bg-[#f5f5f5] rounded-[4px] p-2 flex items-start gap-2">
                    <div className="bg-[#e5deeb] text-[#592eff] rounded-[4px] p-1 text-[11px]">
                      ◉
                    </div>
                    <div>
                      <p className="text-[14px] text-[#757575] leading-snug">
                        {stat.label}
                      </p>
                      <p className="text-[18px] font-semibold text-black mt-0.5">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 px-1 text-[14px]">
                    <span className="text-[#339933] font-medium">↗ +12</span>
                    <span className="text-[#929292]">from last week</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Body: Left Column + Right Column */}
            <div className="flex flex-col xl:flex-row gap-6 items-start">
              {/* Left Column */}
              <div className="flex-1 min-w-0 w-full flex flex-col gap-6">
                {/* Toggle Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-1 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setAudience("brands")}
                      className={`px-[18px] py-2 rounded-[9px] text-[14px] transition cursor-pointer ${
                        audience === "brands"
                          ? "bg-[#18171d] text-white font-semibold"
                          : "text-[#5f5f69] font-medium hover:text-[#18171d]"
                      }`}
                    >
                      Brands
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudience("fans")}
                      className={`px-[18px] py-2 rounded-[9px] text-[14px] transition cursor-pointer ${
                        audience === "fans"
                          ? "bg-[#18171d] text-white font-semibold"
                          : "text-[#5f5f69] font-medium hover:text-[#18171d]"
                      }`}
                    >
                      Fans
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPastCalls((v) => !v)}
                    className="text-[14px] font-medium text-[#353241] hover:text-[#18171d] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{showPastCalls ? "Hide past calls" : "Past calls"}</span>
                    <span>›</span>
                  </button>
                </div>

                {showPastCalls && (
                  <div className="border border-[#e2e0e6] rounded-[14px] p-5 bg-[#fafaf8] flex items-center justify-between">
                    <div>
                      <p className="text-[14px] font-semibold text-[#18171d]">
                        Past calls (2 completed)
                      </p>
                      <p className="text-[13px] text-[#5f5f69] mt-0.5">
                        Noah Brooks · Oct 1 · Voice 15 min · ₹800 · Completed
                      </p>
                    </div>
                    <span className="text-[12px] font-medium text-[#339933] bg-[#c6ede5] px-2.5 py-1 rounded-full">
                      Paid out
                    </span>
                  </div>
                )}

                {/* NEEDS YOUR RESPONSE */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.6px] text-[#5f5f69]">
                      NEEDS YOUR RESPONSE
                    </span>
                    <span className="bg-[#f5f6f9] text-[#18171d] text-[11px] font-semibold px-2 py-0.5 rounded-full">
                      {filteredRequests.length}
                    </span>
                    <div className="flex-1" />
                    <span className="text-[12px] text-[#8a8a96]">
                      Unanswered requests expire after 48h, or 2h before the call
                    </span>
                  </div>

                  {filteredRequests.length === 0 ? (
                    <div className="border border-[#e2e0e6] rounded-[14px] p-6 text-center text-[14px] text-[#5f5f69]">
                      All caught up! No pending {audience} call requests right now.
                    </div>
                  ) : (
                    filteredRequests.map((req) => (
                      <div
                        key={req.id}
                        className="border border-[#e2e0e6] rounded-[14px] p-5 flex flex-col gap-3.5 bg-white"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <div className="size-6 rounded-full bg-[#f5f6f9] text-[#353241] text-[12px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                              {req.initials}
                            </div>
                            <div className="flex flex-col gap-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[15px] font-semibold text-[#18171d]">
                                  {req.name}
                                </span>
                                <span className="bg-[#f5f6f9] text-[#353241] text-[11px] font-medium px-2.5 py-1 rounded-full">
                                  {req.type === "Video" ? "📹" : "📞"} {req.type} ·{" "}
                                  {req.durationMin} min
                                </span>
                              </div>
                              <p className="text-[13px] text-[#5f5f69]">
                                {req.handle} · {req.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <span className="text-[15px] font-semibold text-[#18171d]">
                              ₹{req.price.toLocaleString("en-IN")}
                            </span>
                            <span className="bg-[#fff4e5] text-[#b06810] text-[11px] font-medium px-2.5 py-1 rounded-full">
                              ⏱ {req.respondIn}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <p className="text-[13px] font-medium text-[#353241]">
                            📅 {req.dateLabel}
                          </p>
                          {req.conflictNote && (
                            <div className="bg-[#f5f6f9] rounded-[6px] px-2.5 py-1.5 text-[11px] font-medium text-[#353241] self-start">
                              ⏱ {req.conflictNote}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRequest(req)}
                            className="text-[13px] font-medium text-[#353241] hover:text-[#18171d] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>View details</span>
                            <span>›</span>
                          </button>
                          <div className="flex-1" />
                          <button
                            type="button"
                            onClick={() => {
                              setDecliningRequest(req);
                              setDeclineReason("Busy at that time");
                            }}
                            className="bg-white border border-[#e2e0e6] px-3.5 py-2 rounded-[10px] text-[13px] font-semibold text-[#18171d] hover:bg-[#fafaf8] transition cursor-pointer"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAccept(req)}
                            className="bg-[#18171d] text-white px-3.5 py-2 rounded-[10px] text-[13px] font-semibold hover:bg-[#2b2a33] transition cursor-pointer"
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* UPCOMING */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.6px] text-[#5f5f69]">
                      UPCOMING
                    </span>
                    <span className="bg-[#f5f6f9] text-[#18171d] text-[11px] font-semibold px-2 py-0.5 rounded-full">
                      {filteredUpcoming.length}
                    </span>
                  </div>

                  <div className="border border-[#e2e0e6] rounded-[14px] divide-y divide-[#e2e0e6] bg-white overflow-visible">
                    {filteredUpcoming.length === 0 ? (
                      <div className="p-6 text-center text-[14px] text-[#5f5f69]">
                        No upcoming {audience} calls scheduled.
                      </div>
                    ) : (
                      filteredUpcoming.map((call: UpcomingCall) => (
                        <div
                          key={call.id}
                          className="px-5 py-4 flex items-center gap-4 relative"
                        >
                          <div
                            className={`w-[54px] py-2 rounded-[10px] flex flex-col items-center shrink-0 ${
                              call.isToday
                                ? "bg-[#18171d] text-white"
                                : "bg-[#f5f6f9] text-[#18171d]"
                            }`}
                          >
                            <span
                              className={`text-[10px] font-semibold tracking-[0.5px] ${
                                call.isToday ? "text-[#c8c7d0]" : "text-[#8a8a96]"
                              }`}
                            >
                              {call.dayBadgeTop}
                            </span>
                            <span className="text-[18px] font-semibold leading-tight">
                              {call.dayBadgeNum}
                            </span>
                          </div>

                          <div className="flex items-start gap-2.5 flex-1 min-w-0">
                            <div className="size-6 rounded-full bg-[#f5f6f9] text-[#353241] text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                              {call.initials}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[14px] font-semibold text-[#18171d] truncate">
                                {call.name}
                              </p>
                              <p className="text-[13px] text-[#5f5f69] truncate">
                                {call.type === "Video" ? "📹" : "📞"} {call.timeRange} ·{" "}
                                {call.type} · {call.durationMin} min · ₹
                                {call.price.toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>

                          {call.startsIn ? (
                            <span className="bg-[#f5f6f9] text-[#353241] text-[12px] font-medium px-2.5 py-1.5 rounded-full shrink-0">
                              ⏱ {call.startsIn}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                showToast(
                                  `${call.name} · ${call.timeRange} (${call.type})`
                                )
                              }
                              className="bg-white border border-[#e2e0e6] px-3.5 py-2 rounded-[10px] text-[13px] font-semibold text-[#18171d] hover:bg-[#fafaf8] shrink-0 cursor-pointer"
                            >
                              Details
                            </button>
                          )}

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setMoreMenuId(moreMenuId === call.id ? null : call.id)
                              }
                              className="size-[34px] rounded-[8px] flex items-center justify-center text-[#353241] hover:bg-[#f5f6f9] font-bold cursor-pointer"
                              aria-label="More options"
                            >
                              ⋯
                            </button>
                            {moreMenuId === call.id && (
                              <div className="absolute right-0 top-10 w-[180px] bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_4px_16px_0px_#00000014] p-1.5 z-30 flex flex-col">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMoreMenuId(null);
                                    showToast(`Reminder sent to ${call.name}`);
                                  }}
                                  className="text-left px-3 py-2 rounded-[8px] text-[13px] text-[#353241] hover:bg-[#f5f6f9] cursor-pointer"
                                >
                                  Send reminder
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    cancelUpcoming(call.id);
                                    setMoreMenuId(null);
                                    showToast(
                                      `Cancelled ${call.name}'s call · booking link sent`
                                    );
                                  }}
                                  className="text-left px-3 py-2 rounded-[8px] text-[13px] text-[#d94848] hover:bg-[#fff4f4] cursor-pointer"
                                >
                                  Cancel call
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (340px) */}
              <div className="w-full xl:w-[340px] shrink-0 flex flex-col gap-4">
                {nextCall && (
                  <div className="bg-[#18171d] rounded-[14px] p-5 flex flex-col gap-3.5 text-white">
                    <div className="flex items-center justify-between">
                      <span className="bg-[#2e2d34] text-[#c8c7d0] text-[11px] font-medium px-2.5 py-1 rounded-full">
                        {nextCall.joinState === "started"
                          ? "Call started"
                          : nextCall.joinState === "open"
                          ? "Join window open"
                          : "Next call"}
                      </span>
                      <span className="text-[12px] font-medium text-[#c8c7d0]">
                        {nextCall.joinState === "started"
                          ? "Live now"
                          : nextCall.joinState === "open"
                          ? "in 8m"
                          : "in 2h 15m"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-full bg-[#2e2d34] text-white text-[15px] font-semibold flex items-center justify-center shrink-0">
                        {nextCall.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold truncate">
                          {nextCall.name}
                        </p>
                        <p className="text-[12px] text-[#c8c7d0]">
                          Today · 4:00 PM · {nextCall.type} · {nextCall.durationMin} min
                        </p>
                      </div>
                    </div>

                    {nextCall.joinState === "locked" ? (
                      <button
                        type="button"
                        onClick={() => setNextCallJoinState("open")}
                        className="w-full bg-[#2e2d34] text-[#c8c7d0] py-2.5 px-3.5 rounded-[10px] text-[13px] font-semibold cursor-pointer hover:bg-[#3a3942] transition"
                        title="Click to preview 10-min join window"
                      >
                        Opens at 3:50 PM
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (nextCall.joinState === "open") {
                            setNextCallJoinState("started");
                          } else {
                            showToast(`Joined video room with ${nextCall.name}`);
                          }
                        }}
                        className="w-full bg-white text-[#18171d] py-2.5 px-3.5 rounded-[10px] text-[13px] font-semibold cursor-pointer hover:bg-[#f5f6f9] transition"
                      >
                        {nextCall.joinState === "started"
                          ? "Join now"
                          : "Join call"}
                      </button>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-[#8a8a96]">
                      <span>You can join 10 minutes before the call.</span>
                      {nextCall.joinState !== "locked" && (
                        <button
                          type="button"
                          onClick={() => setNextCallJoinState("locked")}
                          className="underline text-[#c8c7d0] cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="border border-[#e2e0e6] rounded-[12px] px-4 py-3 flex items-center gap-3 bg-white">
                  <span className="text-[16px]">✨</span>
                  <p className="text-[13px] font-medium text-[#18171d] flex-1 leading-snug">
                    Your AI agent spoke with 2 brands — HelloFresh and Warby Parker
                  </p>
                  <button
                    type="button"
                    onClick={() => setAudience("brands")}
                    className="text-[13px] font-semibold text-[#18171d] shrink-0 cursor-pointer"
                  >
                    View all ›
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* C23 — Side Panel: View details */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/25 backdrop-blur-[1px]"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-[440px] bg-white h-full shadow-2xl border-l border-[#e2e0e6] p-7 flex flex-col gap-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-full bg-[#f5f6f9] text-[#353241] text-[14px] font-semibold flex items-center justify-center shrink-0">
                {selectedRequest.initials}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[18px] font-semibold text-[#18171d]">
                  {selectedRequest.name}
                </h2>
                <p className="text-[13px] text-[#5f5f69]">
                  {selectedRequest.handle} · {selectedRequest.memberSince}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  <span className="bg-[#f5f6f9] text-[#353241] text-[11px] font-medium px-2.5 py-1 rounded-full">
                    {selectedRequest.subtitle}
                  </span>
                  <span className="bg-[#fff4e5] text-[#b06810] text-[11px] font-medium px-2.5 py-1 rounded-full">
                    ⏱ {selectedRequest.respondIn}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="size-8 rounded-full flex items-center justify-center text-[#5f5f69] hover:text-[#18171d] hover:bg-[#f5f6f9] text-[16px] cursor-pointer shrink-0"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="h-px bg-[#e2e0e6] w-full" />

            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="size-8 rounded-[8px] bg-[#f5f6f9] flex items-center justify-center text-[14px] shrink-0">
                  {selectedRequest.type === "Video" ? "📹" : "📞"}
                </div>
                <div>
                  <p className="text-[12px] text-[#5f5f69]">Call</p>
                  <p className="text-[14px] font-semibold text-[#18171d]">
                    {selectedRequest.type} call · {selectedRequest.durationMin} min
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="size-8 rounded-[8px] bg-[#f5f6f9] flex items-center justify-center text-[14px] shrink-0">
                  📅
                </div>
                <div>
                  <p className="text-[12px] text-[#5f5f69]">When</p>
                  <p className="text-[14px] font-semibold text-[#18171d]">
                    {selectedRequest.timeLabel}
                  </p>
                  {selectedRequest.conflictNote && (
                    <p className="text-[12px] text-[#8a8a96] mt-0.5 leading-[17px]">
                      {selectedRequest.conflictNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="size-8 rounded-[8px] bg-[#f5f6f9] flex items-center justify-center text-[14px] shrink-0">
                  💳
                </div>
                <div>
                  <p className="text-[12px] text-[#5f5f69]">Payment</p>
                  <p className="text-[14px] font-semibold text-[#18171d]">
                    ₹{selectedRequest.price.toLocaleString("en-IN")} paid
                  </p>
                  <p className="text-[12px] text-[#8a8a96] mt-0.5 leading-[17px]">
                    Held safely until you accept. Refunded to{" "}
                    {selectedRequest.name.split(" ")[0]} automatically if you decline.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#f5f6f9] rounded-[12px] px-4 py-3.5 flex flex-col gap-1.5">
              <p className="text-[12px] font-semibold text-[#5f5f69]">
                Message from {selectedRequest.name.split(" ")[0]}
              </p>
              <p className="text-[14px] leading-[21px] text-[#353241]">
                {selectedRequest.message}
              </p>
            </div>

            <div className="flex-1" />

            <div className="border-t border-[#e2e0e6] pt-4 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDecliningRequest(selectedRequest)}
                className="bg-white border border-[#d94848] text-[#d94848] px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold hover:bg-[#fff4f4] cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleAccept(selectedRequest)}
                className="bg-[#18171d] text-white px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold hover:bg-[#2b2a33] cursor-pointer"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* C36 — Decline Modal */}
      {decliningRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4"
          onClick={() => setDecliningRequest(null)}
        >
          <div
            className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto bg-white border border-[#e2e0e6] rounded-[18px] shadow-2xl p-6 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-semibold text-[#18171d]">
                  Decline {decliningRequest.name}&apos;s request?
                </h2>
                <p className="text-[13px] text-[#5f5f69] mt-0.5">
                  {decliningRequest.dateLabel} · ₹
                  {decliningRequest.price.toLocaleString("en-IN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDecliningRequest(null)}
                aria-label="Close"
                className="size-8 rounded-full flex items-center justify-center text-[#5f5f69] hover:text-[#18171d] hover:bg-[#f5f6f9] cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {DECLINE_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setDeclineReason(reason)}
                  className={`px-3 py-[7px] rounded-full border text-[13px] font-medium transition cursor-pointer ${
                    declineReason === reason
                      ? "bg-[#18171d] text-white border-[#18171d]"
                      : "bg-white text-[#353241] border-[#e2e0e6] hover:bg-[#fafaf8]"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-[13px]">
                <span className="font-semibold text-[#353241]">
                  Message for {decliningRequest.name.split(" ")[0]}
                </span>
                <span className="text-[#8a8a96]">(optional)</span>
              </div>
              <p className="text-[12px] text-[#5f5f69]">
                {decliningRequest.name.split(" ")[0]} will see this. A short note on why helps.
              </p>
              <div className="border-[1.5px] border-[#18171d] rounded-[10px] px-3.5 py-2.5 flex flex-col gap-2">
                <textarea
                  rows={3}
                  maxLength={300}
                  value={declineMessage}
                  onChange={(e) => setDeclineMessage(e.target.value)}
                  placeholder={`e.g. “So sorry ${
                    decliningRequest.name.split(" ")[0]
                  }, I’m travelling that day — would love to chat another time!”`}
                  className="w-full resize-none text-[14px] text-[#18171d] placeholder:text-[#a09fa8] focus:outline-none"
                />
                <span className="text-[11px] text-[#8a8a96] self-end">
                  {declineMessage.length} / 300
                </span>
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sendBookingLink}
                onChange={(e) => setSendBookingLink(e.target.checked)}
                className="mt-1 accent-[#18171d] size-4 rounded cursor-pointer"
              />
              <div>
                <p className="text-[14px] font-medium text-[#18171d]">
                  Send my booking link so {decliningRequest.name.split(" ")[0]} can pick another time
                </p>
                <p className="text-[12px] text-[#5f5f69]">
                  They&apos;ll see your open times for the next 30 days.
                </p>
              </div>
            </label>

            <div className="bg-[#f5f6f9] rounded-[10px] px-3 py-2.5 flex items-center gap-2 text-[12px] text-[#353241]">
              <span>💳</span>
              <span>
                {decliningRequest.name.split(" ")[0]} gets her ₹
                {decliningRequest.price.toLocaleString("en-IN")} back automatically. The slot opens up for others.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDecliningRequest(null)}
                className="bg-white border border-[#e2e0e6] px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold text-[#18171d] hover:bg-[#fafaf8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecline}
                className="bg-[#d94848] text-white px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold hover:bg-[#c53a3a] cursor-pointer"
              >
                Decline request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Toast Nudge (C32) */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#18171d] text-white px-5 py-3 rounded-full shadow-lg text-[13px] font-medium flex items-center gap-3">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#aaa8b4] hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
