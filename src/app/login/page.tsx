"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") ?? "/";
  // Only allow same-site paths, never an external URL.
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  const [step, setStep] = useState<"email" | "code" | "details">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Already signed in? Skip straight to the details form, or leave if done.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data.email) return;
        if (data.name && data.phone) {
          window.location.replace(next);
          return;
        }
        setEmail(data.email);
        setName(data.name ?? "");
        setPhone(data.phone ?? "");
        setCity(data.city ?? "");
        setStep("details");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [next]);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setStatus("pending");
    setErrorMessage("");

    const res = await fetch("/api/auth/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();

    if (!res.ok || !data.ok) {
      setStatus("error");
      setErrorMessage(data.error ?? "Something went wrong. Please try again.");
      return;
    }

    setStatus("idle");
    setStep("code");
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setStatus("pending");
    setErrorMessage("");

    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json();

    if (!res.ok || !data.ok) {
      setStatus("error");
      setErrorMessage(data.error ?? "Something went wrong. Please try again.");
      return;
    }

    setToast("OTP verified");

    if (data.needsProfile) {
      setName(data.profile?.name ?? "");
      setPhone(data.profile?.phone ?? "");
      setCity(data.profile?.city ?? "");
      setStatus("idle");
      setStep("details");
      return;
    }

    // Let the toast show briefly before leaving the page.
    setTimeout(finish, 900);
  }

  function finish() {
    // Full navigation so the header picks up the signed-in user.
    window.location.assign(next);
  }

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    setStatus("pending");
    setErrorMessage("");

    const res = await fetch("/api/auth/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, city }),
    });
    const data = await res.json();

    if (!res.ok || !data.ok) {
      setStatus("error");
      setErrorMessage(data.error ?? "Something went wrong. Please try again.");
      return;
    }

    setToast("Details saved");
    setTimeout(finish, 900);
  }

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed left-1/2 top-6 z-50 flex -translate-x-1/2 items-center gap-2 bg-navy px-5 py-3 text-sm text-paper shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="invite-frame relative bg-white p-10 text-navy shadow-[0_30px_60px_-40px_rgba(20,43,63,0.5)] ring-1 ring-navy/10"
      >
        <h1 className="font-display text-4xl text-navy">
          {step === "details" ? "A little about you" : "Sign in"}
        </h1>
        <p className="mt-2 text-sm text-navy/60">
          {step === "email"
            ? "We'll email you a 6-digit code — no password needed."
            : step === "code"
              ? `Enter the code we sent to ${email}.`
              : "So we know who we're designing for and how to reach you about your order."}
        </p>

        {step === "details" ? (
          <form onSubmit={handleSaveDetails} className="mt-8 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-navy/80">
              Full name
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="border border-navy/15 bg-paper px-4 py-2.5 text-navy outline-none focus:border-vermilion"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-navy/80">
              Mobile number (WhatsApp)
              <div className="flex border border-navy/15 bg-paper focus-within:border-vermilion">
                <span className="flex items-center border-r border-navy/15 px-3 text-navy/60">+91</span>
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={14}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^\d\s+]/g, ""))}
                  placeholder="98765 43210"
                  className="w-full bg-transparent px-4 py-2.5 text-navy outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-navy/80">
              <span>
                City <span className="text-navy/40">(optional)</span>
              </span>
              <input
                type="text"
                maxLength={80}
                autoComplete="address-level2"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Chennai"
                className="border border-navy/15 bg-paper px-4 py-2.5 text-navy outline-none focus:border-vermilion"
              />
            </label>

            <p className="text-xs text-navy/50">Signed in as {email}</p>

            {status === "error" && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={status === "pending"}
              className="mt-2 bg-navy px-6 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
            >
              {status === "pending" ? "Saving..." : "Save & continue"}
            </button>
          </form>
        ) : step === "email" ? (
          <form
            onSubmit={handleRequestOtp}
            className="mt-8 flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1.5 text-sm text-navy/80">
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="border border-navy/15 bg-paper px-4 py-2.5 text-navy outline-none focus:border-vermilion"
              />
            </label>

            {status === "error" && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={status === "pending"}
              className="mt-2 bg-navy px-6 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
            >
              {status === "pending" ? "Sending code..." : "Send sign-in code"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleVerifyOtp}
            className="mt-8 flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1.5 text-sm text-navy/80">
              6-digit code
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="border border-navy/15 bg-paper px-4 py-2.5 text-center text-2xl tracking-[0.5em] text-navy outline-none focus:border-vermilion"
              />
            </label>

            {status === "error" && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={status === "pending" || code.length !== 6}
              className="mt-2 bg-navy px-6 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
            >
              {status === "pending" ? "Verifying..." : "Verify & Sign in"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setStatus("idle");
                setErrorMessage("");
              }}
              className="text-xs text-navy/50 hover:text-vermilion"
            >
              Use a different email
            </button>
          </form>
        )}
      </motion.div>
    </>
  );
}

export default function LoginPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
