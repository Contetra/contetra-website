"use client";

import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BLOG_ACCESS_STORAGE_KEY,
  useRequestBlogOtpMutation,
  useVerifyBlogOtpMutation,
} from "@/redux/api/postsApi";
import { APIError } from "@/interface/api-response.types";

const RESEND_SECONDS = 60;

interface BlogOtpGateProps {
  slug: string;
  onVerified: () => void;
}

const errorMessage = (err: unknown) =>
  (err as APIError)?.data?.response?.message || "Something went wrong";

export const BlogOtpGate = ({ slug, onVerified }: BlogOtpGateProps) => {
  const [step, setStep] = useState<"details" | "otp">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const [requestOtp, { isLoading: isRequesting }] = useRequestBlogOtpMutation();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyBlogOtpMutation();

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const sendOtp = async () => {
    if (!captchaToken) {
      setCaptchaError("Please verify the captcha");
      return;
    }
    try {
      const res = await requestOtp({
        body: {
          full_name: fullName.trim(),
          email: email.trim(),
          ...(mobile.trim() ? { mobile: mobile.trim() } : {}),
          slug,
        },
        captchaToken,
      }).unwrap();
      toast.success(res?.response?.message || "Verification code sent");
      setStep("otp");
      setOtp("");
      setSecondsLeft(res?.response?.resend_after ?? RESEND_SECONDS);
    } catch (err) {
      const retry = (
        err as { data?: { response?: { retry_after?: number } } }
      )?.data?.response?.retry_after;
      if (typeof retry === "number") {
        setStep("otp");
        setSecondsLeft(retry);
      }
      toast.error(errorMessage(err));
    } finally {
      // Turnstile tokens are single-use.
      setCaptchaToken(null);
      turnstileRef.current?.reset();
    }
  };

  const onDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendOtp();
  };

  const onVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await verifyOtp({ email: email.trim(), otp, slug }).unwrap();
      const token = res?.response?.access_token;
      if (!token) throw new Error("No token");
      window.sessionStorage.setItem(BLOG_ACCESS_STORAGE_KEY, token);
      onVerified();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="flex w-full items-center justify-center px-4 mt-4 mb-10">
      <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-[0_18px_55px_rgba(18,12,84,0.08)] dark:bg-[#111827]">
        <h2 className="text-center text-xl font-semibold">Continue reading</h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          This article is protected. Verify your email to read it.
        </p>

        {step === "details" ? (
          <form onSubmit={onDetailsSubmit} className="mt-6 flex flex-col gap-4">
            <Input
              required
              minLength={2}
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              required
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              type="tel"
              placeholder="Mobile number (optional)"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
            {captchaError && (
              <p className="text-sm text-red-500">{captchaError}</p>
            )}
            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              onSuccess={(t) => {
                setCaptchaToken(t);
                setCaptchaError(null);
              }}
            />
            <Button
              type="submit"
              disabled={isRequesting}
              className="h-11 bg-[#56B9F7] text-white hover:bg-[#42aef1]"
            >
              {isRequesting && <Loader className="animate-spin" />} Send code
            </Button>
          </form>
        ) : (
          <form onSubmit={onVerifySubmit} className="mt-6 flex flex-col gap-4">
            <p className="text-center text-sm text-gray-500">
              Enter the 6-digit code sent to <strong>{email}</strong>
            </p>
            <Input
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="text-center text-xl tracking-[0.5em]"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />
            <Button
              type="submit"
              disabled={isVerifying || otp.length !== 6}
              className="h-11 bg-[#56B9F7] text-white hover:bg-[#42aef1]"
            >
              {isVerifying && <Loader className="animate-spin" />} Verify
            </Button>

            <div className="flex flex-col items-center gap-2">
              {captchaError && (
                <p className="text-sm text-red-500">{captchaError}</p>
              )}
              <Turnstile
                ref={turnstileRef}
                siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                onSuccess={(t) => {
                  setCaptchaToken(t);
                  setCaptchaError(null);
                }}
              />
              <Button
                type="button"
                variant="ghost"
                disabled={secondsLeft > 0 || isRequesting}
                onClick={() => void sendOtp()}
              >
                {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
              </Button>
              <button
                type="button"
                className="text-xs text-gray-500 underline"
                onClick={() => setStep("details")}
              >
                Change details
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
