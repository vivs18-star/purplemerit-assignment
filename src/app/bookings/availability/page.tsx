"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { DayAvailability, UnavailableRange, useAppState } from "@/lib/app-state";

const TIMEZONES = [
  "Asia/Kolkata (IST)",
  "America/New_York (EST)",
  "Europe/London (GMT)",
  "Asia/Singapore (SGT)",
];

export default function AvailabilityPage() {
  const router = useRouter();
  const { state, setState } = useAppState();

  const [tab, setTab] = useState<"availability" | "pricing">("availability");
  const [weeklyHours, setWeeklyHours] = useState<DayAvailability[]>(state.weeklyHours);
  const [unavailableDays, setUnavailableDays] = useState<UnavailableRange[]>(
    state.unavailableDays
  );
  const [timezone, setTimezone] = useState(state.timezone);
  const [bookingRules, setBookingRules] = useState(state.bookingRules);
  const [pricing, setPricing] = useState(state.pricing);

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Inline + Add hours state (C25)
  const [addingDay, setAddingDay] = useState<string | null>(null);
  const [newBlockText, setNewBlockText] = useState("7:00 – 9:00 PM");

  // Copy popover state (C26 / C26b)
  const [copySourceDay, setCopySourceDay] = useState<string | null>(null);
  const [copyTargets, setCopyTargets] = useState<string[]>([]);

  // Add unavailable days modal (C27)
  const [showUnavailModal, setShowUnavailModal] = useState(false);
  const [rangeStart, setRangeStart] = useState<number>(20);
  const [rangeEnd, setRangeEnd] = useState<number>(22);
  const [unavailNote, setUnavailNote] = useState("Goa shoot");

  // Unsaved changes modal (C41)
  const [pendingNavHref, setPendingNavHref] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pendingNavHref) {
        setPendingNavHref(null);
      } else if (showUnavailModal) {
        setShowUnavailModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pendingNavHref, showUnavailModal]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handleSave = () => {
    if (!dirty || saving) return;
    setSaving(true);
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        weeklyHours,
        unavailableDays,
        timezone,
        bookingRules,
        pricing,
      }));
      setSaving(false);
      setDirty(false);
      showToast("Changes saved");
    }, 450);
  };

  const toggleDay = (dayName: string) => {
    setWeeklyHours((prev) =>
      prev.map((d) =>
        d.day === dayName
          ? {
              ...d,
              enabled: !d.enabled,
              blocks: !d.enabled && d.blocks.length === 0 ? ["10:00 AM – 2:00 PM"] : d.blocks,
            }
          : d
      )
    );
    setDirty(true);
  };

  const removeBlock = (dayName: string, idx: number) => {
    setWeeklyHours((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d;
        const nextBlocks = d.blocks.filter((_, i) => i !== idx);
        return { ...d, blocks: nextBlocks, enabled: nextBlocks.length > 0 };
      })
    );
    setDirty(true);
  };

  const commitAddBlock = (dayName: string) => {
    const trimmed = newBlockText.trim();
    if (!trimmed) {
      setAddingDay(null);
      return;
    }
    setWeeklyHours((prev) =>
      prev.map((d) =>
        d.day === dayName
          ? { ...d, enabled: true, blocks: [...d.blocks, trimmed] }
          : d
      )
    );
    setAddingDay(null);
    setNewBlockText("7:00 – 9:00 PM");
    setDirty(true);
  };

  const applyCopyHours = () => {
    if (!copySourceDay) return;
    const source = weeklyHours.find((d) => d.day === copySourceDay);
    if (!source) return;
    if (copyTargets.length === 0) {
      setCopySourceDay(null);
      return;
    }
    setWeeklyHours((prev) =>
      prev.map((d) =>
        copyTargets.includes(d.day)
          ? { ...d, enabled: source.enabled, blocks: [...source.blocks] }
          : d
      )
    );
    setDirty(true);
    setCopySourceDay(null);
    setCopyTargets([]);
    showToast(`Copied ${source.day}'s hours`);
  };

  const handleAddUnavailable = () => {
    const s = Math.min(rangeStart, rangeEnd);
    const e = Math.max(rangeStart, rangeEnd);
    const count = e - s + 1;
    const newItem: UnavailableRange = {
      id: `unavail-${Date.now()}`,
      monthLabel: "OCT",
      daysLabel: s === e ? `${s}` : `${s}–${e}`,
      note: unavailNote.trim() || "Unavailable",
      fullSummary: `Oct ${s} – Oct ${e} · ${count} day${count > 1 ? "s" : ""} unavailable`,
    };
    setUnavailableDays((prev) => [...prev, newItem]);
    setDirty(true);
    setShowUnavailModal(false);
    showToast(`Added ${newItem.daysLabel} Oct to unavailable days`);
  };

  const handleBeforeNavigate = (href: string) => {
    if (dirty) {
      setPendingNavHref(href);
      return false;
    }
    return true;
  };

  return (
    <div className="min-h-screen flex bg-white text-[#18171d] pb-24 pt-14 md:pt-0">
      <Sidebar onBeforeNavigate={handleBeforeNavigate} />

      <main className="flex-1 min-w-0 px-6 lg:px-10 py-7 flex flex-col gap-6 max-w-[1180px]">
        {/* Back */}
        <button
          type="button"
          onClick={() => {
            if (dirty) {
              setPendingNavHref("/bookings");
            } else {
              router.push("/bookings");
            }
          }}
          className="self-start flex items-center gap-1.5 text-[13px] font-medium text-[#5f5f69] hover:text-[#18171d] cursor-pointer"
        >
          <span>←</span>
          <span>Bookings</span>
        </button>

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-[24px] font-semibold text-[#18171d]">
              Availability &amp; pricing
            </h1>
            <p className="text-[14px] text-[#5f5f69]">
              Set when people can book you, and what your calls cost.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={timezone}
              onChange={(e) => {
                setTimezone(e.target.value);
                setDirty(true);
              }}
              className="bg-white border border-[#e2e0e6] rounded-[10px] px-3.5 py-2.5 text-[13px] font-medium text-[#353241] focus:outline-none cursor-pointer"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  🌐 {tz}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty || saving}
              className={`px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold transition ${
                dirty
                  ? "bg-[#18171d] text-white hover:bg-[#2b2a33] cursor-pointer"
                  : "bg-[#eceae7] text-[#a09fa8] cursor-not-allowed"
              }`}
            >
              {saving ? "Saving…" : "Save availability"}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-1 self-start flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("availability")}
            className={`px-[18px] py-[9px] rounded-[9px] text-[14px] flex items-center gap-2 transition cursor-pointer ${
              tab === "availability"
                ? "bg-[#18171d] text-white font-semibold"
                : "text-[#5f5f69] font-medium hover:text-[#18171d]"
            }`}
          >
            <span>📅</span>
            <span>Availability</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("pricing")}
            className={`px-[18px] py-[9px] rounded-[9px] text-[14px] flex items-center gap-2 transition cursor-pointer ${
              tab === "pricing"
                ? "bg-[#18171d] text-white font-semibold"
                : "text-[#5f5f69] font-medium hover:text-[#18171d]"
            }`}
          >
            <span>💲</span>
            <span>Pricing</span>
          </button>
        </div>

        {tab === "availability" ? (
          <div className="flex flex-col xl:flex-row gap-6 items-start">
            {/* Left: Weekly hours */}
            <div className="flex-1 min-w-0 w-full border border-[#e2e0e6] rounded-[14px] p-6 flex flex-col gap-4 bg-white">
              <div className="flex flex-col gap-1">
                <h2 className="text-[16px] font-semibold text-[#18171d]">
                  Weekly hours
                </h2>
                <p className="text-[13px] leading-[18px] text-[#5f5f69]">
                  Set when you&apos;re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.
                </p>
              </div>

              <div className="divide-y divide-[#e2e0e6]">
                {weeklyHours.map((d) => (
                  <div
                    key={d.day}
                    className="py-3 flex flex-wrap sm:flex-nowrap items-center gap-4 relative"
                  >
                    <button
                      type="button"
                      onClick={() => toggleDay(d.day)}
                      className={`size-5 rounded-[5px] flex items-center justify-center shrink-0 cursor-pointer transition ${
                        d.enabled
                          ? "bg-[#18171d] text-white"
                          : "bg-white border-[1.5px] border-[#d8d5cf]"
                      }`}
                      aria-label={`Toggle ${d.day}`}
                    >
                      {d.enabled && <span className="text-[11px] font-bold">✓</span>}
                    </button>

                    <span
                      className={`w-[100px] text-[14px] shrink-0 ${
                        d.enabled
                          ? "font-semibold text-[#18171d]"
                          : "font-medium text-[#8a8a96]"
                      }`}
                    >
                      {d.day}
                    </span>

                    <div className="flex-1 flex flex-wrap items-center gap-2 min-w-0">
                      {!d.enabled ? (
                        <span className="text-[13px] text-[#8a8a96]">
                          Unavailable
                        </span>
                      ) : (
                        <>
                          {d.blocks.map((block, idx) => (
                            <span
                              key={idx}
                              className="group bg-white border border-[#d8d5cf] rounded-[8px] px-3 py-[7px] text-[13px] font-medium text-[#18171d] inline-flex items-center gap-2"
                            >
                              <span>{block}</span>
                              <button
                                type="button"
                                onClick={() => removeBlock(d.day, idx)}
                                className="text-[#8a8a96] hover:text-[#d94848] text-[11px] cursor-pointer"
                                aria-label="Remove time block"
                              >
                                ✕
                              </button>
                            </span>
                          ))}

                          {addingDay === d.day ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={newBlockText}
                                onChange={(e) => setNewBlockText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitAddBlock(d.day);
                                  if (e.key === "Escape") setAddingDay(null);
                                }}
                                className="h-[32px] w-[145px] px-2.5 rounded-[8px] border border-[#18171d] text-[13px] focus:outline-none"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => commitAddBlock(d.day)}
                                className="h-[32px] px-2.5 rounded-[8px] bg-[#18171d] text-white text-[12px] font-semibold cursor-pointer"
                              >
                                Add
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAddingDay(d.day)}
                              className="size-[30px] border border-[#e2e0e6] rounded-[8px] flex items-center justify-center text-[#353241] hover:bg-[#f5f6f9] cursor-pointer"
                              title="Add hours"
                            >
                              +
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setCopySourceDay(copySourceDay === d.day ? null : d.day);
                          setCopyTargets([]);
                        }}
                        className="text-[12px] font-medium text-[#8a8a96] hover:text-[#18171d] cursor-pointer"
                      >
                        Copy
                      </button>

                      {copySourceDay === d.day && (
                        <div className="absolute right-0 top-7 w-[220px] bg-white border border-[#e2e0e6] rounded-[12px] shadow-lg p-3 z-30 flex flex-col gap-2">
                          <p className="text-[12px] font-semibold text-[#18171d]">
                            Copy {d.day} hours to:
                          </p>
                          <div className="flex flex-col gap-1.5 max-h-[180px] overflow-y-auto">
                            {weeklyHours
                              .filter((other) => other.day !== d.day)
                              .map((other) => (
                                <label
                                  key={other.day}
                                  className="flex items-center gap-2 text-[13px] text-[#353241] cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={copyTargets.includes(other.day)}
                                    onChange={(e) => {
                                      setCopyTargets((prev) =>
                                        e.target.checked
                                          ? [...prev, other.day]
                                          : prev.filter((x) => x !== other.day)
                                      );
                                    }}
                                    className="accent-[#18171d]"
                                  />
                                  <span>{other.day}</span>
                                </label>
                              ))}
                          </div>
                          <button
                            type="button"
                            onClick={applyCopyHours}
                            className="w-full py-1.5 rounded-[8px] bg-[#18171d] text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#f5f6f9] rounded-[10px] px-3.5 py-3 flex items-start gap-2.5 text-[12px] leading-[18px] text-[#353241]">
                <span>🛡️</span>
                <span>
                  Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
                </span>
              </div>
            </div>

            {/* Right Column (360px) */}
            <div className="w-full xl:w-[360px] shrink-0 flex flex-col gap-4">
              {/* Unavailable days */}
              <div className="border border-[#e2e0e6] rounded-[14px] p-5 flex flex-col gap-3 bg-white">
                <h3 className="text-[15px] font-semibold text-[#18171d]">
                  Unavailable days
                </h3>
                <p className="text-[12px] text-[#5f5f69]">
                  No one can book you on these days. If your AI agent is on, it still takes brand calls.
                </p>

                {unavailableDays.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#f5f6f9] rounded-[10px] px-3 py-2.5 flex items-center gap-3"
                  >
                    <div className="w-11 flex flex-col items-center shrink-0">
                      <span className="text-[10px] font-semibold text-[#8a8a96]">
                        {item.monthLabel}
                      </span>
                      <span className="text-[15px] font-semibold text-[#18171d]">
                        {item.daysLabel}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[#18171d] truncate">
                        {item.note}
                      </p>
                      <p className="text-[12px] text-[#5f5f69]">
                        Unavailable all day
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUnavailableDays((prev) =>
                          prev.filter((u) => u.id !== item.id)
                        );
                        setDirty(true);
                      }}
                      className="text-[12px] text-[#8a8a96] hover:text-[#d94848] cursor-pointer"
                      aria-label="Remove unavailable range"
                    >
                      ✕
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setShowUnavailModal(true)}
                  className="w-full bg-white border border-[#e2e0e6] rounded-[10px] py-2 text-[13px] font-semibold text-[#18171d] hover:bg-[#fafaf8] cursor-pointer"
                >
                  Add unavailable days
                </button>
              </div>

              {/* Booking rules */}
              <div className="border border-[#e2e0e6] rounded-[14px] p-5 flex flex-col gap-3.5 bg-white">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#18171d]">
                    Booking rules
                  </h3>
                  <p className="text-[12px] text-[#5f5f69] mt-1">
                    Recommended settings — most creators keep these.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#353241]">
                    Break between calls
                  </span>
                  <select
                    value={bookingRules.breakBetween}
                    onChange={(e) => {
                      setBookingRules((r) => ({ ...r, breakBetween: e.target.value }));
                      setDirty(true);
                    }}
                    className="bg-[#f5f6f9] rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-[#18171d] cursor-pointer"
                  >
                    <option>10 min</option>
                    <option>15 min</option>
                    <option>30 min</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#353241]">
                    Notice before a booking
                  </span>
                  <select
                    value={bookingRules.noticeBefore}
                    onChange={(e) => {
                      setBookingRules((r) => ({ ...r, noticeBefore: e.target.value }));
                      setDirty(true);
                    }}
                    className="bg-[#f5f6f9] rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-[#18171d] cursor-pointer"
                  >
                    <option>12 hours</option>
                    <option>24 hours</option>
                    <option>48 hours</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#353241]">
                    Book up to
                  </span>
                  <select
                    value={bookingRules.bookAhead}
                    onChange={(e) => {
                      setBookingRules((r) => ({ ...r, bookAhead: e.target.value }));
                      setDirty(true);
                    }}
                    className="bg-[#f5f6f9] rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-[#18171d] cursor-pointer"
                  >
                    <option>14 days ahead</option>
                    <option>30 days ahead</option>
                    <option>60 days ahead</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBookingRules({
                      breakBetween: "15 min",
                      noticeBefore: "24 hours",
                      bookAhead: "30 days ahead",
                    });
                    setDirty(true);
                  }}
                  className="self-start text-[12px] font-semibold text-[#353241] hover:text-[#18171d] cursor-pointer"
                >
                  Reset to recommended
                </button>
              </div>

              {/* Barter collaborations */}
              <div className="border border-[#e2e0e6] rounded-[14px] p-5 flex flex-col gap-2.5 bg-white">
                <h3 className="text-[15px] font-semibold text-[#18171d]">
                  Barter collaborations
                </h3>
                <p className="text-[12px] text-[#5f5f69]">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
                </p>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#339933] shrink-0" />
                  <span className="text-[13px] font-semibold text-[#18171d]">
                    Available to you — under 10,000 Instagram followers
                  </span>
                </div>
                <p className="text-[12px] text-[#5f5f69]">
                  AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those yourself.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Pricing Tab */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-[#e2e0e6] rounded-[14px] p-6 flex flex-col gap-4 bg-white">
              <h2 className="text-[16px] font-semibold text-[#18171d]">
                Fan 1:1 Call Pricing
              </h2>
              <p className="text-[13px] text-[#5f5f69]">
                Set rates for paid fan video and voice calls.
              </p>

              {[
                { key: "video15" as const, label: "Video call · 15 min" },
                { key: "video30" as const, label: "Video call · 30 min" },
                { key: "voice15" as const, label: "Voice call · 15 min" },
                { key: "voice30" as const, label: "Voice call · 30 min" },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-2 border-b border-[#f0eeeb] last:border-b-0"
                >
                  <span className="text-[14px] font-medium text-[#353241]">
                    {item.label}
                  </span>
                  <div className="flex items-center border border-[#e2e0e6] rounded-[8px] px-3 h-10 w-[130px]">
                    <span className="text-[14px] text-[#5f5f69] mr-1">₹</span>
                    <input
                      type="number"
                      value={pricing[item.key]}
                      onChange={(e) => {
                        setPricing((p) => ({
                          ...p,
                          [item.key]: Number(e.target.value) || 0,
                        }));
                        setDirty(true);
                      }}
                      className="w-full text-[14px] font-semibold text-[#18171d] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-[#e2e0e6] rounded-[14px] p-6 flex flex-col gap-4 bg-white self-start">
              <h2 className="text-[16px] font-semibold text-[#18171d]">
                Brand Collab Calls
              </h2>
              <p className="text-[13px] text-[#5f5f69]">
                Minimum consultation rate for brand discovery calls.
              </p>
              <div className="flex items-center justify-between gap-4 py-2">
                <span className="text-[14px] font-medium text-[#353241]">
                  30 min Brand Discovery
                </span>
                <div className="flex items-center border border-[#e2e0e6] rounded-[8px] px-3 h-10 w-[140px]">
                  <span className="text-[14px] text-[#5f5f69] mr-1">₹</span>
                  <input
                    type="number"
                    value={pricing.brandCallBase}
                    onChange={(e) => {
                      setPricing((p) => ({
                        ...p,
                        brandCallBase: Number(e.target.value) || 0,
                      }));
                      setDirty(true);
                    }}
                    className="w-full text-[14px] font-semibold text-[#18171d] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating booking link pill */}
      <div className="fixed bottom-6 right-8 z-30 bg-white border border-[#e2e0e6] rounded-full pl-4 pr-2 py-2 shadow-[0px_8px_12px_#00000024] flex items-center gap-2.5">
        <span className="text-[14px]">🌐</span>
        <div className="leading-tight mr-1">
          <p className="text-[11px] font-medium text-[#5f5f69]">
            Your booking page
          </p>
          <p className="text-[13px] font-semibold text-[#18171d]">
            creator.link/{state.profile.username || "aanya"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(
              `https://creator.link/${state.profile.username || "aanya"}`
            );
            showToast("Booking link copied");
          }}
          className="bg-white border border-[#e2e0e6] rounded-full px-3.5 py-2 text-[13px] font-semibold text-[#18171d] hover:bg-[#fafaf8] cursor-pointer"
        >
          Copy
        </button>
        <button
          type="button"
          onClick={() => router.push("/bookings")}
          className="bg-[#18171d] text-white rounded-full px-3.5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#2b2a33] cursor-pointer"
        >
          <span>↗</span>
          <span>Open</span>
        </button>
      </div>

      {/* C27 — Add unavailable days Modal */}
      {showUnavailModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4"
          onClick={() => setShowUnavailModal(false)}
        >
          <div
            className="w-full max-w-[560px] max-h-[90vh] overflow-y-auto bg-white border border-[#e2e0e6] rounded-[18px] shadow-2xl p-7 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-[#18171d]">
                Add unavailable days
              </h2>
              <button
                type="button"
                onClick={() => setShowUnavailModal(false)}
                aria-label="Close"
                className="size-8 rounded-full flex items-center justify-center text-[#5f5f69] hover:text-[#18171d] hover:bg-[#f5f6f9] cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#18171d]">
                October 2026
              </span>
              <span className="text-[12px] text-[#8a8a96]">
                Click start &amp; end day
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[12px] text-[#8a8a96]">
              {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                <div key={d} className="py-1 font-medium">
                  {d}
                </div>
              ))}
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const s = Math.min(rangeStart, rangeEnd);
                const e = Math.max(rangeStart, rangeEnd);
                const isStart = day === s;
                const isEnd = day === e;
                const inRange = day > s && day < e;
                const isExistingOff = day >= 15 && day <= 18;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      if (rangeStart !== rangeEnd) {
                        setRangeStart(day);
                        setRangeEnd(day);
                      } else {
                        setRangeEnd(day);
                      }
                    }}
                    className={`h-9 text-[13px] flex items-center justify-center cursor-pointer transition ${
                      isStart || isEnd
                        ? "bg-[#18171d] text-white font-semibold rounded-[8px]"
                        : inRange
                        ? "bg-[#e2e0e6] text-[#18171d] font-semibold"
                        : isExistingOff
                        ? "text-[#8a8a96] line-through"
                        : "text-[#18171d] hover:bg-[#f5f6f9] rounded-[8px]"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-[#8a8a96]">
              Oct 15–18 is already unavailable (Travelling)
            </p>

            <div className="bg-[#f3f2f0] rounded-[10px] px-3 py-2.5 flex items-center gap-2 text-[13px] font-semibold text-[#18171d]">
              <span>📅</span>
              <span>
                Oct {Math.min(rangeStart, rangeEnd)} – Oct{" "}
                {Math.max(rangeStart, rangeEnd)} ·{" "}
                {Math.abs(rangeEnd - rangeStart) + 1} day
                {Math.abs(rangeEnd - rangeStart) > 0 ? "s" : ""} unavailable
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#353241]">
                Note for yourself (optional)
              </label>
              <input
                type="text"
                value={unavailNote}
                onChange={(e) => setUnavailNote(e.target.value)}
                className="border border-[#e2e0e6] rounded-[10px] px-3 py-2.5 text-[14px] text-[#18171d] focus:outline-none focus:border-[#18171d]"
              />
            </div>

            <div className="bg-[#fff4e5] rounded-[12px] px-4 py-3.5 flex flex-col gap-2">
              <p className="text-[13px] font-semibold text-[#b06810]">
                ⚠ 2 booked calls fall on these days
              </p>
              <p className="text-[12px] text-[#5f5f69]">
                <strong className="text-[#18171d]">Ananya Rao</strong> · Wed, Oct 21 · 6:00 PM · Voice
              </p>
              <p className="text-[12px] text-[#5f5f69]">
                <strong className="text-[#18171d]">Mamaearth</strong> · Thu, Oct 22 · 2:00 PM · Video
              </p>
              <p className="text-[12px] leading-[18px] text-[#b06810]">
                These calls stay booked. If you can&apos;t make one, cancel it from Upcoming — they&apos;ll get your booking link to pick another time.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowUnavailModal(false)}
                className="bg-white border border-[#e2e0e6] px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold text-[#18171d] hover:bg-[#fafaf8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddUnavailable}
                className="bg-[#18171d] text-white px-[18px] py-[11px] rounded-[10px] text-[14px] font-semibold hover:bg-[#2b2a33] cursor-pointer"
              >
                Add unavailable days
              </button>
            </div>
          </div>
        </div>
      )}

      {/* C41 — Unsaved changes Modal */}
      {pendingNavHref && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4"
          onClick={() => setPendingNavHref(null)}
        >
          <div
            className="w-full max-w-[420px] bg-white border border-[#e2e0e6] rounded-[18px] shadow-2xl p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-[#18171d]">
                Unsaved changes
              </h2>
              <button
                type="button"
                onClick={() => setPendingNavHref(null)}
                aria-label="Close"
                className="size-8 rounded-full flex items-center justify-center text-[#5f5f69] hover:text-[#18171d] hover:bg-[#f5f6f9] cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
            <p className="text-[14px] text-[#5f5f69]">
              You have unsaved availability changes. Save before leaving?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingNavHref(null)}
                className="bg-white border border-[#e2e0e6] px-4 py-2.5 rounded-[10px] text-[14px] font-semibold text-[#18171d] hover:bg-[#fafaf8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingNavHref;
                  setPendingNavHref(null);
                  setDirty(false);
                  router.push(target);
                }}
                className="bg-white border border-[#e2e0e6] px-4 py-2.5 rounded-[10px] text-[14px] font-semibold text-[#d94848] cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingNavHref;
                  setState((prev) => ({
                    ...prev,
                    weeklyHours,
                    unavailableDays,
                    timezone,
                    bookingRules,
                    pricing,
                  }));
                  setPendingNavHref(null);
                  setDirty(false);
                  router.push(target);
                }}
                className="bg-[#18171d] text-white px-4 py-2.5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
              >
                Save &amp; leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#18171d] text-white px-5 py-3 rounded-full shadow-lg text-[13px] font-medium">
          {toast}
        </div>
      )}
    </div>
  );
}
