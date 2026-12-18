"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/app-state";

type AuthStep =
  | "entry"
  | "existing-password"
  | "new-password"
  | "reset-request"
  | "reset-sent"
  | "otp"
  | "profile"
  | "website";

const EXISTING_EMAILS = new Set(["elena@example.com"]);
const EXISTING_PHONES = new Set(["+1 (415) 555-0192", "4155550192", "+14155550192"]);
const TAKEN_USERNAMES = new Set(["admin", "creators", "taken"]);

export function AuthFlow() {
  const router = useRouter();
  const { state, updateProfile } = useAppState();

  const [step, setStep] = useState<AuthStep>("entry");
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // OTP state
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendSeconds, setResendSeconds] = useState(30);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Profile completion state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Website theme
  const [siteTheme, setSiteTheme] = useState<"light" | "warm" | "dark">(
    state.profile.websiteTheme || "light"
  );

  useEffect(() => {
    if (step !== "otp" || resendSeconds <= 0) return;
    const t = setInterval(() => {
      setResendSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [step, resendSeconds]);

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "email") {
      const trimmed = email.trim().toLowerCase();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        setError("Please enter a valid email address.");
        return;
      }
      setEmail(trimmed);
      setPassword("");
      if (EXISTING_EMAILS.has(trimmed)) {
        setStep("existing-password");
      } else {
        setStep("new-password");
      }
    } else {
      const cleaned = phone.trim();
      const digits = cleaned.replace(/\D/g, "");
      if (digits.length < 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
      setOtp(["", "", "", "", "", ""]);
      setResendSeconds(30);
      setStep("otp");
    }
  };

  const handleSocialSignIn = (provider: "Google" | "Apple") => {
    const demoEmail = provider === "Google" ? "elena@example.com" : "creator@icloud.com";
    const isExisting = EXISTING_EMAILS.has(demoEmail);
    updateProfile({
      email: demoEmail,
      isExistingAccount: isExisting,
      isLoggedIn: true,
      hasCompletedSetup: isExisting,
    });
    if (isExisting) {
      router.push("/bookings");
    } else {
      setEmail(demoEmail);
      setStep("profile");
    }
  };

  const handleExistingPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 4 || password === "wrong") {
      setError("Incorrect password. Please try again.");
      return;
    }
    updateProfile({
      email,
      firstName: "Elena",
      lastName: "Vance",
      username: "elena",
      avatarUrl: "/assets/avatar-aanya.png",
      isExistingAccount: true,
      isLoggedIn: true,
      hasCompletedSetup: true,
    });
    router.push("/bookings");
  };

  const handleNewPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const strong =
      password.length >= 8 &&
      /[A-Za-z]/.test(password) &&
      /[0-9]/.test(password);
    if (!strong) {
      setError("Use 8+ characters with a mix of letters, numbers & symbols.");
      return;
    }
    updateProfile({
      email,
      isExistingAccount: false,
      isLoggedIn: true,
      hasCompletedSetup: false,
    });
    setStep("profile");
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    setError(null);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtp(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) return;
    if (code === "000000") {
      setError("Incorrect verification code. Please try again.");
      return;
    }
    const normalized = phone.replace(/\s+/g, "");
    const isExisting =
      EXISTING_PHONES.has(phone.trim()) || EXISTING_PHONES.has(normalized);
    if (isExisting) {
      updateProfile({
        phone: phone.trim(),
        isExistingAccount: true,
        isLoggedIn: true,
        hasCompletedSetup: true,
      });
      router.push("/bookings");
    } else {
      updateProfile({
        phone: phone.trim(),
        isExistingAccount: false,
        isLoggedIn: true,
        hasCompletedSetup: false,
      });
      setStep("profile");
    }
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Invalid file type. Please upload a PNG or JPG image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File too large. Maximum size is 5 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    setAvatarPreview(url);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
    if (!firstName.trim() || !lastName.trim() || !cleanUsername) return;
    if (TAKEN_USERNAMES.has(cleanUsername)) {
      setError("This username is already taken. Try another one.");
      return;
    }
    updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: cleanUsername,
      avatarUrl: avatarPreview || "/assets/avatar-aanya.png",
    });
    setStep("website");
  };

  const handleFinishOnboarding = () => {
    updateProfile({
      websiteTheme: siteTheme,
      hasCompletedSetup: false,
    });
    router.push("/bookings");
  };

  const entryReady =
    mode === "email" ? email.trim().length > 0 : phone.trim().length > 0;
  const otpComplete = otp.every((d) => d.length === 1);
  const profileReady =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    username.trim().length > 0;

  if (step === "website") {
    const displayName =
      `${firstName || state.profile.firstName} ${lastName || state.profile.lastName}`.trim();
    const displayHandle = username || state.profile.username || "elena";
    const isDark = siteTheme === "dark";
    const isWarm = siteTheme === "warm";

    return (
      <div className="min-h-screen bg-[#fafaf8] px-6 py-10 flex flex-col items-center">
        <div className="text-center max-w-[640px] mb-8">
          <h1 className="text-[28px] font-semibold text-[#18171d] tracking-[-0.02em]">
            Here&apos;s your website
          </h1>
          <p className="text-[15px] text-[#5f5f69] mt-1">
            Preview and customize the look — you can always change this later.
          </p>
        </div>

        <div className="w-full max-w-[1160px] flex flex-col lg:flex-row gap-8 items-start justify-center">
          {/* Browser Chrome Preview (800px) */}
          <div className="w-full lg:w-[800px] bg-white border border-[#e2e0e6] rounded-[16px] shadow-[0px_4px_16px_0px_#0000000f] overflow-hidden shrink-0">
            <div className="h-[44px] bg-[#f5f6f9] border-b border-[#e2e0e6] px-4 flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-[#e2e0e6]" />
              <span className="size-2.5 rounded-full bg-[#e2e0e6]" />
              <span className="size-2.5 rounded-full bg-[#e2e0e6]" />
              <div className="ml-3 bg-white border border-[#e2e0e6] rounded-[6px] px-3 py-1 text-[12px] text-[#5f5f69]">
                creators.app/{displayHandle}
              </div>
            </div>

            <div
              className={`p-8 transition-colors ${
                isDark
                  ? "bg-[#18171d] text-white"
                  : isWarm
                  ? "bg-[#f8f5ef] text-[#18171d]"
                  : "bg-white text-[#18171d]"
              }`}
            >
              <div className="flex items-center justify-between pb-6 border-b border-current/10">
                <div className="flex items-center gap-6 text-[13px] font-medium">
                  <span className="underline underline-offset-8">Home</span>
                  <span className="opacity-60">Exclusive</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] opacity-80">Log In</span>
                  <span
                    className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-semibold ${
                      isDark
                        ? "bg-white text-[#18171d]"
                        : "bg-[#18171d] text-white"
                    }`}
                  >
                    Join
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6">
                <div className="md:col-span-5 flex flex-col items-center text-center">
                  <div className="w-full h-[140px] rounded-[12px] bg-gradient-to-br from-[#592eff]/20 via-[#e7defd] to-[#ffe8cc]" />
                  <img
                    src={avatarPreview || "/assets/avatar-aanya.png"}
                    alt={displayName}
                    className="size-[76px] rounded-full object-cover border-4 border-white -mt-9 shadow-sm"
                  />
                  <h2 className="text-[18px] font-semibold mt-3 flex items-center gap-1.5">
                    {displayName}
                    <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#592eff] text-white text-[10px]">
                      ✓
                    </span>
                  </h2>
                  <p className="text-[12px] opacity-70 mt-1.5 leading-relaxed">
                    Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good.
                  </p>
                  <div className="grid grid-cols-2 gap-2 w-full mt-4">
                    <div
                      className={`py-2 px-3 rounded-[8px] text-[12px] font-semibold ${
                        isDark
                          ? "bg-white text-[#18171d]"
                          : "bg-[#18171d] text-white"
                      }`}
                    >
                      Book 1:1 Call
                    </div>
                    <div className="py-2 px-3 rounded-[8px] text-[12px] font-semibold border border-current/15">
                      Connect ▾
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 flex flex-col gap-4">
                  <div className="flex gap-2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#18171d] text-white">
                      All
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium border border-current/15 opacity-75">
                      Members Only
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium border border-current/15 opacity-75">
                      Public
                    </span>
                  </div>
                  <div className="rounded-[12px] border border-current/10 p-4">
                    <p className="text-[11px] opacity-60 mb-2">Pinned · 1h ago</p>
                    <div className="h-[110px] rounded-[8px] bg-current/5 flex items-center justify-center text-[12px] opacity-50">
                      Sunday market haul + studio bag
                    </div>
                    <p className="text-[13px] font-medium mt-2.5">
                      Sunday market haul + what&apos;s in my studio bag this week
                    </p>
                  </div>
                  <div className="rounded-[12px] border border-current/10 p-4">
                    <p className="text-[11px] opacity-60 mb-1">2h ago</p>
                    <p className="text-[12px] opacity-80 leading-relaxed">
                      Three things I wish someone told me before my first year of teaching yoga: rest is a practice, not a reward...
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customize Panel */}
          <div className="w-full lg:w-[320px] bg-white border border-[#e2e0e6] rounded-[16px] p-6 shadow-[0px_4px_16px_0px_#0000000f] flex flex-col gap-5">
            <div>
              <h3 className="text-[16px] font-semibold text-[#18171d]">
                Customize appearance
              </h3>
              <p className="text-[13px] text-[#5f5f69] mt-1">
                Pick a theme for your creator page.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(["light", "warm", "dark"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSiteTheme(t)}
                  className={`py-2.5 px-3 rounded-[10px] border text-[13px] font-medium capitalize transition cursor-pointer ${
                    siteTheme === t
                      ? "border-[#18171d] bg-[#18171d] text-white"
                      : "border-[#e2e0e6] bg-white text-[#353241] hover:bg-[#fafaf8]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="bg-[#f5f6f9] rounded-[10px] p-3.5 text-[12px] text-[#5f5f69] leading-relaxed">
              Your page is live at{" "}
              <span className="font-semibold text-[#18171d]">
                creators.app/{displayHandle}
              </span>
              . Next, set up your 1:1 call bookings.
            </div>

            <button
              type="button"
              onClick={handleFinishOnboarding}
              className="w-full h-[48px] rounded-[8px] bg-[#592eff] hover:bg-[#4920e6] text-white font-semibold text-[15px] transition cursor-pointer"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-white px-4 py-10">
      {/* Background image matching Figma auth frames */}
      <img
        src="/assets/auth-bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />
      <div
        className={`absolute inset-0 pointer-events-none ${
          step === "entry"
            ? "backdrop-blur-[2px] bg-[#ffffffcc]"
            : "backdrop-blur-[9.3px] bg-[#ffffff80]"
        }`}
      />

      {step === "profile" ? (
        <form
          onSubmit={handleProfileSubmit}
          className="relative z-10 w-full max-w-[440px] bg-white border border-[#e2e0e6] rounded-[16px] shadow-[0px_4px_16px_0px_#0000000f] px-10 py-12 flex flex-col items-center gap-6"
        >
          <div className="text-center">
            <h1 className="text-[28px] font-bold text-[#353241] leading-tight">
              Complete your profile
            </h1>
            <p className="text-[14px] text-[#5f5f69] mt-1.5">
              This is how fans will see you.
            </p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative size-[90px] rounded-full bg-[#d9d9d9] flex items-center justify-center cursor-pointer group overflow-visible"
              aria-label="Upload profile photo"
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="size-[90px] rounded-full object-cover"
                />
              ) : (
                <svg
                  className="size-[42px] text-[#6c6c77]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
              {!avatarPreview && (
                <span className="absolute bottom-0 right-0 size-[22px] rounded-full bg-[#353241] text-white text-[14px] font-bold flex items-center justify-center">
                  +
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (avatarPreview) {
                  fileInputRef.current?.click();
                } else {
                  setAvatarPreview("/assets/avatar-aanya.png");
                }
              }}
              className="text-[13px] font-medium text-[#5f5f69] underline cursor-pointer"
            >
              {avatarPreview ? "Replace Photo" : "Use sample photo"}
            </button>
            {uploadError && (
              <p className="text-[12px] text-[#d94848] text-center">{uploadError}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium text-[#5f5f69]">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="h-[56px] px-4 rounded-[8px] border border-[#e2e0e6] text-[16px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none focus:border-[#18171d]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium text-[#5f5f69]">
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                className="h-[56px] px-4 rounded-[8px] border border-[#e2e0e6] text-[16px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none focus:border-[#18171d]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-[13px] font-medium text-[#5f5f69]">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(null);
              }}
              placeholder="Choose a username"
              className={`h-[56px] px-4 rounded-[8px] border text-[16px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none ${
                error
                  ? "border-[#d94848]"
                  : "border-[#e2e0e6] focus:border-[#18171d]"
              }`}
            />
            {error && <p className="text-[12px] text-[#d94848]">{error}</p>}
          </div>

          <p className="text-[12px] text-[#6c6c77]">
            creators.app/{username.trim().toLowerCase() || "username"}
          </p>

          <button
            type="submit"
            disabled={!profileReady}
            className={`w-full h-[48px] rounded-[8px] font-medium text-[16px] transition ${
              profileReady
                ? "bg-[#592eff] hover:bg-[#4920e6] text-white cursor-pointer"
                : "bg-[#e5e5e8] text-[#a6a6ad] cursor-not-allowed"
            }`}
          >
            Continue
          </button>
        </form>
      ) : (
        <div className="relative z-10 w-full max-w-[560px] bg-white border border-[#e2e0e6] rounded-[24px] shadow-[0px_4px_12px_0px_#00000014] overflow-hidden">
          {step === "entry" && (
            <>
              <form
                onSubmit={handleEntrySubmit}
                className="px-8 sm:px-12 pt-12 pb-8 flex flex-col items-center gap-6"
              >
                <div
                  className="size-[72px] rounded-[36px] bg-[#18171d] flex items-center justify-center shadow-sm"
                  aria-label="Creators.app logo"
                >
                  <svg
                    className="size-8 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="text-center flex flex-col gap-1">
                  <h1 className="text-[20px] font-semibold leading-[28px] text-[#353241]">
                    Welcome to Creators.app
                  </h1>
                  <p className="text-[16px] leading-[24px] text-[#5f5f69]">
                    Please sign in or sign up below.
                  </p>
                </div>

                <div className="w-full flex flex-col gap-3">
                  <div className="flex items-center justify-between w-full">
                    <label className="text-[16px] font-semibold leading-[24px] text-[#353241]">
                      {mode === "email" ? "Email" : "Mobile number"}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode(mode === "email" ? "phone" : "email");
                        setError(null);
                      }}
                      className="flex items-center gap-1.5 text-[16px] font-semibold leading-[24px] text-[#5f5f69] hover:text-[#18171d] cursor-pointer"
                    >
                      <img
                        src={
                          mode === "email"
                            ? "/assets/icon-mobile.svg"
                            : "/assets/icon-envelope.svg"
                        }
                        alt=""
                        className="size-4"
                      />
                      <span>
                        {mode === "email" ? "Use Mobile Number" : "Use Email"}
                      </span>
                    </button>
                  </div>

                  <input
                    type={mode === "email" ? "email" : "tel"}
                    value={mode === "email" ? email : phone}
                    onChange={(e) => {
                      if (mode === "email") setEmail(e.target.value);
                      else setPhone(e.target.value);
                      setError(null);
                    }}
                    placeholder={
                      mode === "email" ? "you@email.com" : "+1 (415) 000-0000"
                    }
                    className={`w-full h-[56px] px-4 rounded-[8px] border text-[16px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none ${
                      error
                        ? "border-[#d94848]"
                        : "border-[#e2e0e6] focus:border-[#18171d]"
                    }`}
                  />
                  {error && <p className="text-[12px] text-[#d94848]">{error}</p>}
                </div>

                <button
                  type="submit"
                  disabled={!entryReady}
                  className={`w-full h-[48px] rounded-[8px] font-semibold text-[16px] leading-[24px] transition ${
                    entryReady
                      ? "bg-[#18171d] text-white hover:bg-[#2b2a33] cursor-pointer"
                      : "bg-[#e5e5e8] text-[#a6a6ad] cursor-not-allowed"
                  }`}
                >
                  {mode === "email" ? "Continue with Email" : "Send Code"}
                </button>

                <p className="text-[12px] text-[#6c6c77] text-center">
                  {mode === "email" ? (
                    <>
                      Demo: <span className="font-medium text-[#353241]">elena@example.com</span> (existing) or any new email (onboarding flow).
                    </>
                  ) : (
                    <>
                      Demo: <span className="font-medium text-[#353241]">+1 (415) 555-0192</span> (existing) or any 10-digit number (OTP flow).
                    </>
                  )}
                </p>
              </form>

              <div className="h-px w-full bg-[#f0eeeb]" />
              <div className="px-8 sm:px-12 pt-8 pb-12 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => handleSocialSignIn("Google")}
                  className="w-full h-[44px] bg-[#fafaf8] border border-[#e2e0e6] rounded-[12px] flex items-center justify-center gap-2.5 text-[16px] font-semibold text-[#353241] hover:bg-[#f1f0ec] transition cursor-pointer"
                >
                  <img src="/assets/icon-google.svg" alt="" className="size-5" />
                  <span>Sign in with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialSignIn("Apple")}
                  className="w-full h-[44px] bg-[#fafaf8] border border-[#e2e0e6] rounded-[12px] flex items-center justify-center gap-2.5 text-[16px] font-semibold text-[#353241] hover:bg-[#f1f0ec] transition cursor-pointer"
                >
                  <img src="/assets/icon-apple.svg" alt="" className="size-5" />
                  <span>Sign in with Apple</span>
                </button>
              </div>
            </>
          )}

          {step === "existing-password" && (
            <form
              onSubmit={handleExistingPasswordSubmit}
              className="p-8 sm:p-12 flex flex-col gap-6"
            >
              <button
                type="button"
                onClick={() => {
                  setStep("entry");
                  setError(null);
                }}
                className="self-start p-1 -ml-1 cursor-pointer"
                aria-label="Back"
              >
                <img src="/assets/icon-arrow-left.svg" alt="" className="size-4" />
              </button>

              <div className="h-[56px] bg-[#f1f0ec] px-4 rounded-[8px] flex items-center justify-between">
                <span className="text-[16px] text-[#353241] truncate">{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep("entry");
                    setError(null);
                  }}
                  className="text-[16px] font-semibold text-[#18171d] cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
                  Enter your password
                </h1>
                <p className="text-[16px] leading-[24px] text-[#5f5f69]">
                  Welcome back! Enter your password to continue.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter your password"
                    className={`w-full h-[56px] pl-4 pr-12 rounded-[8px] border text-[16px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none ${
                      error
                        ? "border-[#d94848]"
                        : "border-[#e2e0e6] focus:border-[#18171d]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    <img src="/assets/icon-eye.svg" alt="" className="size-5" />
                  </button>
                </div>
                {error && <p className="text-[12px] text-[#d94848]">{error}</p>}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep("reset-request");
                    }}
                    className="text-[16px] font-semibold text-[#18171d] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={password.length === 0}
                className={`w-full h-[48px] rounded-[8px] font-semibold text-[16px] transition ${
                  password.length > 0
                    ? "bg-[#18171d] text-white hover:bg-[#2b2a33] cursor-pointer"
                    : "bg-[#e5e5e8] text-[#a6a6ad] cursor-not-allowed"
                }`}
              >
                Log In
              </button>
            </form>
          )}

          {step === "new-password" && (
            <form
              onSubmit={handleNewPasswordSubmit}
              className="p-8 sm:p-12 flex flex-col gap-6"
            >
              <button
                type="button"
                onClick={() => {
                  setStep("entry");
                  setError(null);
                }}
                className="self-start p-1 -ml-1 cursor-pointer"
                aria-label="Back"
              >
                <img src="/assets/icon-arrow-left.svg" alt="" className="size-4" />
              </button>

              <div className="h-[56px] bg-[#f1f0ec] px-4 rounded-[8px] flex items-center justify-between">
                <span className="text-[16px] text-[#353241] truncate">{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep("entry");
                    setError(null);
                  }}
                  className="text-[16px] font-semibold text-[#18171d] cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
                  Create a password
                </h1>
                <p className="text-[16px] leading-[24px] text-[#5f5f69]">
                  You&apos;re creating a new Creators.app account.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="Create a password"
                    className={`w-full h-[56px] pl-4 pr-12 rounded-[8px] border text-[16px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none ${
                      error
                        ? "border-[#d94848]"
                        : "border-[#e2e0e6] focus:border-[#18171d]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    <img src="/assets/icon-eye.svg" alt="" className="size-5" />
                  </button>
                </div>
                <p
                  className={`text-[12px] ${
                    error ? "text-[#d94848]" : "text-[#6c6c77]"
                  }`}
                >
                  {error ||
                    "Use 8+ characters with a mix of letters, numbers & symbols."}
                </p>
              </div>

              <button
                type="submit"
                disabled={password.length === 0}
                className={`w-full h-[48px] rounded-[8px] font-semibold text-[16px] transition ${
                  password.length > 0
                    ? "bg-[#18171d] text-white hover:bg-[#2b2a33] cursor-pointer"
                    : "bg-[#e5e5e8] text-[#a6a6ad] cursor-not-allowed"
                }`}
              >
                Create Account
              </button>
            </form>
          )}

          {step === "reset-request" && (
            <div className="p-8 sm:p-12 flex flex-col gap-6">
              <button
                type="button"
                onClick={() => setStep("existing-password")}
                className="self-start p-1 -ml-1 cursor-pointer"
                aria-label="Back"
              >
                <img src="/assets/icon-arrow-left.svg" alt="" className="size-4" />
              </button>

              <div className="h-[56px] bg-[#f1f0ec] px-4 rounded-[8px] flex items-center justify-between">
                <span className="text-[16px] text-[#353241] truncate">{email}</span>
                <button
                  type="button"
                  onClick={() => setStep("entry")}
                  className="text-[16px] font-semibold text-[#18171d] cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
                  Reset your password
                </h1>
                <p className="text-[16px] leading-[24px] text-[#5f5f69]">
                  We&apos;ll send a reset link to the email above.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep("reset-sent")}
                className="w-full h-[48px] rounded-[8px] bg-[#18171d] text-white font-semibold text-[16px] hover:bg-[#2b2a33] transition cursor-pointer"
              >
                Send Reset Link
              </button>
            </div>
          )}

          {step === "reset-sent" && (
            <div className="p-8 sm:p-12 flex flex-col gap-6">
              <button
                type="button"
                onClick={() => setStep("reset-request")}
                className="self-start p-1 -ml-1 cursor-pointer"
                aria-label="Back"
              >
                <img src="/assets/icon-arrow-left.svg" alt="" className="size-4" />
              </button>

              <div className="h-[56px] bg-[#f1f0ec] px-4 rounded-[8px] flex items-center justify-between">
                <span className="text-[16px] text-[#353241] truncate">{email}</span>
                <button
                  type="button"
                  onClick={() => setStep("entry")}
                  className="text-[16px] font-semibold text-[#18171d] cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
                  Check your inbox
                </h1>
                <p className="text-[16px] leading-[24px] text-[#5f5f69]">
                  We&apos;ve sent a password reset link to {email}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep("existing-password")}
                className="w-full h-[48px] rounded-[8px] bg-[#18171d] text-white font-semibold text-[16px] hover:bg-[#2b2a33] transition cursor-pointer"
              >
                Back to Log In
              </button>

              <p className="text-[13px] text-[#6c6c77] text-center">
                Didn&apos;t get it?{" "}
                <button
                  type="button"
                  onClick={() => setStep("reset-sent")}
                  className="text-[#353241] font-medium underline cursor-pointer"
                >
                  Resend link
                </button>
              </p>
            </div>
          )}

          {step === "otp" && (
            <form
              onSubmit={handleVerifyOtp}
              className="p-8 sm:p-12 flex flex-col gap-6"
            >
              <button
                type="button"
                onClick={() => {
                  setStep("entry");
                  setError(null);
                }}
                className="self-start p-1 -ml-1 cursor-pointer"
                aria-label="Back"
              >
                <img src="/assets/icon-arrow-left.svg" alt="" className="size-4" />
              </button>

              <div className="flex flex-col gap-1">
                <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
                  Enter verification code
                </h1>
                <p className="text-[16px] leading-[24px] text-[#5f5f69]">
                  We sent a 6-digit code to {phone}.
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 w-full">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className={`size-[56px] text-center text-[20px] font-semibold rounded-[8px] border text-[#353241] focus:outline-none ${
                      error
                        ? "border-[#d94848]"
                        : "border-[#e2e0e6] focus:border-[#18171d]"
                    }`}
                  />
                ))}
              </div>
              {error && <p className="text-[12px] text-[#d94848] -mt-3">{error}</p>}

              <div className="flex items-center justify-center gap-1 text-[12px]">
                <span className="text-[#5f5f69]">Didn&apos;t get a code?</span>
                {resendSeconds > 0 ? (
                  <span className="text-[#353241]">
                    Resend in 00:{String(resendSeconds).padStart(2, "0")}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResendSeconds(30)}
                    className="text-[#18171d] font-semibold underline cursor-pointer"
                  >
                    Resend code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!otpComplete}
                className={`w-full h-[48px] rounded-[8px] font-semibold text-[16px] transition ${
                  otpComplete
                    ? "bg-[#18171d] text-white hover:bg-[#2b2a33] cursor-pointer"
                    : "bg-[#e5e5e8] text-[#a6a6ad] cursor-not-allowed"
                }`}
              >
                Verify
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
