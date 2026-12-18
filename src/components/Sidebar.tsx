"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppState } from "@/lib/app-state";

interface SidebarProps {
  onBeforeNavigate?: (href: string) => boolean;
}

export function Sidebar({ onBeforeNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, updateProfile, resetDemoState } = useAppState();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials =
    `${state.profile.firstName?.[0] || "A"}${state.profile.lastName?.[0] || "K"}`.toUpperCase();
  const fullName = `${state.profile.firstName || "Aanya"} ${state.profile.lastName || "Kapoor"}`.trim();

  const handleNav = (e: React.MouseEvent, href: string) => {
    if (onBeforeNavigate && !onBeforeNavigate(href)) {
      e.preventDefault();
      return;
    }
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="w-[266px] bg-[#f5f6f9] border-r border-[#c0bebc] min-h-screen px-5 py-6 flex flex-col gap-5 h-full overflow-y-auto">
      {/* Brand */}
      <div className="flex items-center justify-between">
        <Link
          href="/bookings"
          onClick={(e) => handleNav(e, "/bookings")}
          className="flex items-center gap-2"
        >
          <div className="size-6 rounded-[6px] bg-[#18171d] shrink-0 flex items-center justify-center">
            <svg
              className="size-3.5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path
                d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-[16px] font-semibold leading-6 text-[#353241]">
            Creators.app
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden text-[#5f5f69] text-[18px] px-1 cursor-pointer"
          aria-label="Close navigation"
        >
          ✕
        </button>
      </div>

      {/* YOUR WEBSITE */}
      <div className="flex flex-col gap-2">
        <p className="text-[12px] leading-4 text-[#6c6c77] pt-1 pb-1.5">
          YOUR WEBSITE
        </p>
        <Link
          href="/dashboard/home"
          onClick={(e) => handleNav(e, "/dashboard/home")}
          className="h-[56px] bg-white border border-[#e2e0e6] rounded-[12px] px-3 flex items-center gap-2.5 hover:border-[#c0bebc] transition"
        >
          <div className="size-8 rounded-full bg-[#2b2b2b] text-white text-[12px] font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <span className="text-[13px] font-medium text-[#353241] truncate flex-1">
            creators.app/{state.profile.username || "aanya"}
          </span>
          <svg
            className="size-4 text-[#5f5f69] shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>

      {/* OVERVIEW */}
      <div className="flex flex-col gap-0.5">
        <p className="text-[12px] leading-4 text-[#6c6c77] pl-2.5 pt-1 pb-1.5">
          OVERVIEW
        </p>
        <NavItem
          label="Home"
          href="/dashboard/home"
          active={pathname === "/dashboard/home"}
          onClick={(e) => handleNav(e, "/dashboard/home")}
          icon={
            <path
              d="M2.5 7.5L8 2.5l5.5 5v5.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V7.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          }
        />
        <NavItem
          label="Bookings"
          href="/bookings"
          active={pathname.startsWith("/bookings")}
          onClick={(e) => handleNav(e, "/bookings")}
          icon={
            <>
              <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
              <path d="M5.5 2v2.5M10.5 2v2.5M2.5 6.5h11" strokeLinecap="round" />
            </>
          }
        />
        <NavItem
          label="Messages"
          href="/dashboard/messages"
          active={pathname === "/dashboard/messages"}
          onClick={(e) => handleNav(e, "/dashboard/messages")}
          icon={
            <path
              d="M8 13.5a5.5 5.5 0 1 0-4.7-2.6L2.5 13.5l2.8-.7A5.5 5.5 0 0 0 8 13.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          }
        />
        <NavItem
          label="Analytics"
          href="/dashboard/analytics"
          active={pathname === "/dashboard/analytics"}
          onClick={(e) => handleNav(e, "/dashboard/analytics")}
          icon={
            <path
              d="M3 13V8m5 5V3m5 10V6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          }
        />
      </div>

      {/* MAIN */}
      <div className="flex flex-col gap-0.5">
        <p className="text-[12px] leading-4 text-[#6c6c77] pl-2.5 pt-1 pb-1.5">
          MAIN
        </p>
        <NavItem
          label="Brands & Work"
          href="/dashboard/brands"
          active={pathname === "/dashboard/brands"}
          badge="3"
          onClick={(e) => handleNav(e, "/dashboard/brands")}
          icon={
            <path
              d="M2.5 8l3-3 2.5 2.5L11 4.5l2.5 2.5-5.5 5.5L2.5 8z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          }
        />
        <NavItem
          label="DM Automation"
          href="/dashboard/dm-automation"
          active={pathname === "/dashboard/dm-automation"}
          onClick={(e) => handleNav(e, "/dashboard/dm-automation")}
          icon={
            <path
              d="M9 2L4 9h4l-1 5 5-7H8l1-5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          }
        />
        <NavItem
          label="Scheduling Posts"
          href="/dashboard/scheduling"
          active={pathname === "/dashboard/scheduling"}
          onClick={(e) => handleNav(e, "/dashboard/scheduling")}
          icon={
            <>
              <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
              <circle cx="6" cy="6.5" r="1" />
              <path d="M3 11.5l3-3 2.5 2 2-2 2.5 3" strokeLinecap="round" />
            </>
          }
        />
      </div>

      {/* MORE */}
      <div className="flex flex-col gap-0.5">
        <p className="text-[12px] leading-4 text-[#6c6c77] pl-2.5 pt-1 pb-1.5">
          MORE
        </p>
        <NavItem
          label="Wallet & Earnings"
          href="/dashboard/wallet"
          active={pathname === "/dashboard/wallet"}
          onClick={(e) => handleNav(e, "/dashboard/wallet")}
          icon={
            <>
              <rect x="2.5" y="4" width="11" height="8.5" rx="1.5" />
              <path d="M10.5 8.25h3" strokeLinecap="round" />
            </>
          }
        />
        <NavItem
          label="Learn & Earn"
          href="/dashboard/learn"
          active={pathname === "/dashboard/learn"}
          onClick={(e) => handleNav(e, "/dashboard/learn")}
          icon={
            <path
              d="M2.5 4.5A2 2 0 0 1 4.5 3H8v10H4.5a2 2 0 0 0-2 1.5V4.5zm11 0A2 2 0 0 0 11.5 3H8v10h3.5a2 2 0 0 1 2 1.5V4.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          }
        />
      </div>

      <div className="flex-1" />

      {/* Account Block */}
      <div className="relative">
        {accountMenuOpen && (
          <div className="absolute bottom-[70px] left-0 right-0 bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_4px_16px_0px_#00000014] p-1.5 flex flex-col gap-1 z-20">
            <button
              type="button"
              onClick={() => {
                updateProfile({
                  hasCompletedSetup: !state.profile.hasCompletedSetup,
                });
                setAccountMenuOpen(false);
                if (!pathname.startsWith("/bookings")) {
                  router.push("/bookings");
                }
              }}
              className="text-left px-3 py-2 rounded-[8px] text-[13px] text-[#353241] hover:bg-[#f5f6f9] cursor-pointer"
            >
              {state.profile.hasCompletedSetup
                ? "Preview First-Time Intro (C0)"
                : "Switch to Active Dashboard (C1)"}
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoState();
                setAccountMenuOpen(false);
                router.push("/login");
              }}
              className="text-left px-3 py-2 rounded-[8px] text-[13px] text-[#d94848] hover:bg-[#fff4f4] cursor-pointer"
            >
              Log out &amp; Reset Demo
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountMenuOpen((o) => !o)}
          className="w-full h-[63px] bg-white border border-[#e2e0e6] rounded-[12px] px-2.5 py-2 flex items-center justify-between gap-2.5 cursor-pointer hover:border-[#c0bebc] transition"
        >
          <div className="size-8 rounded-full bg-[#2b2b2b] text-white text-[12px] font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[14px] font-semibold text-[#353241] truncate">
              {fullName}
            </p>
            <p className="text-[11px] text-[#6c6c77] truncate">
              {state.profile.email || "aanya@example.com"}
            </p>
          </div>
          <svg
            className="size-4 text-[#5f5f69] shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              d="M5 6l3-3 3 3M5 10l3 3 3-3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar + Drawer */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#f5f6f9] border-b border-[#c0bebc] px-4 flex items-center justify-between z-30">
        <Link href="/bookings" className="flex items-center gap-2">
          <div className="size-6 rounded-[6px] bg-[#18171d] flex items-center justify-center">
            <svg
              className="size-3.5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path
                d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-[15px] font-semibold text-[#353241]">
            Creators.app
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="px-3 py-1.5 rounded-[8px] bg-white border border-[#e2e0e6] text-[13px] font-medium text-[#18171d] cursor-pointer"
        >
          ☰ Menu
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex bg-black/35">
          {sidebarContent}
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  );
}

function NavItem({
  label,
  href,
  active,
  badge,
  icon,
  onClick,
}: {
  label: string;
  href: string;
  active: boolean;
  badge?: string;
  icon: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center justify-between px-2.5 py-[9px] rounded-[8px] text-[15px] transition ${
        active
          ? "bg-white border border-[#e2e0e6] text-[#18171d] font-medium"
          : "text-[#353241] hover:bg-white/60"
      }`}
    >
      <span className="flex items-center gap-2.5">
        <svg
          className="size-4 text-[#353241] shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          {icon}
        </svg>
        <span>{label}</span>
      </span>
      {badge && (
        <span className="size-[18px] rounded-[9px] bg-[#e5484d] text-white text-[11px] font-medium flex items-center justify-center">
          {badge}
        </span>
      )}
    </Link>
  );
}
