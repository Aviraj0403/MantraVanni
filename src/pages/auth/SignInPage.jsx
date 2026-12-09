import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { FcGoogle } from "react-icons/fc";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "../../utils/toast";
import { safeRedirect } from "../../utils/Axios";
import OtpInput from "../../components/OtpInput";
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, EyeOff, Flame, Lock, Mail, Pause, Play, Smartphone, Sparkle, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPublicSettings } from "../../services/settingsApi";

import "./SignInPage.css";

const OTP_LENGTH = 6;
const INCENSE_POSTER = "/videos/mantravanni-incense-ritual-poster.jpg";

function SignInVisual() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pauseForReducedMotion = (event) => {
      if (event.matches) video.pause();
    };

    if (!motionPreference.matches) video.play().catch(() => {});
    motionPreference.addEventListener("change", pauseForReducedMotion);
    return () => motionPreference.removeEventListener("change", pauseForReducedMotion);
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  return (
    <div className="signin-visual">
      <div className="signin-arch" aria-hidden="true">
        {videoUnavailable ? (
          <img src={INCENSE_POSTER} alt="" />
        ) : (
          <video
            ref={videoRef}
            src="/videos/mantravanni-incense-ritual.mp4"
            poster={INCENSE_POSTER}
            muted
            loop
            playsInline
            preload="none"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setVideoUnavailable(true)}
          />
        )}
      </div>
      <div className="signin-visual-title" aria-hidden="true">
        <span className="signin-ornament"><Sparkle size={20} strokeWidth={1.35} /></span>
        <p>Make time<br />for <em>stillness.</em></p>
      </div>
      {!videoUnavailable && (
        <button type="button" className="signin-video-toggle" onClick={togglePlayback} aria-label={playing ? "Pause incense video" : "Play incense video"}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

const SignInPage = () => {
  const [loginType, setLoginType] = useState("mobile");
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSessionId, setOtpSessionId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    login,
    googleLogin,
    sendPhoneOTP,
    verifyPhoneOTP,
    phoneDirectLogin,
  } = useAuth();

  // Per-store option: "direct" = phone number only (no SMS OTP), "otp" = 6-digit OTP (default).
  const { data: storeSettings } = useQuery({ queryKey: ["publicSettings"], queryFn: getPublicSettings, staleTime: 5 * 60 * 1000 });
  const directPhoneLogin = storeSettings?.phoneLoginMode === "direct";

  const navigate = useNavigate();
  const location = useLocation();

  // Only same-site relative paths are honoured (open-redirect protection).
  const redirectTo = safeRedirect(
    location.state?.from?.pathname ||
      (typeof location.state?.from === "string" ? location.state.from : null) ||
      new URLSearchParams(location.search).get("redirect"),
    "/"
  );

  /* ---------------- EMAIL LOGIN ---------------- */
  const handleCustomSignIn = async () => {
    if (!emailOrUsername || !password) {
      toast.error("Please fill all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: emailOrUsername.includes("@") ? emailOrUsername : undefined,
        userName: !emailOrUsername.includes("@") ? emailOrUsername : undefined,
        password,
      });
      toast.success("Successfully logged in");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Invalid login details");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------- PHONE OTP LOGIN ---------------- */
  const handleSendOtp = async () => {
    if (mobile.length !== 10) {
      toast.error("Please enter a 10-digit number");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await sendPhoneOTP(`+91${mobile}`, otpSessionId);
      setOtpSessionId(response.sessionId || otpSessionId);
      setOtp("");
      toast.success(response.message || "OTP sent");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Could not send OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectPhoneLogin = async () => {
    if (mobile.length !== 10) {
      toast.error("Please enter a 10-digit number");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await phoneDirectLogin(`+91${mobile}`);
      toast.success(response?.message?.replace(/\s*\(.*\)/, "") || "Login successful");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== OTP_LENGTH) {
      toast.error(`Enter the ${OTP_LENGTH}-digit OTP`);
      return;
    }
    setIsSubmitting(true);
    try {
      await verifyPhoneOTP(otpSessionId, otp);
      toast.success("Login successful");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "OTP verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------- GOOGLE LOGIN ---------------- */
  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    try {
      await googleLogin();
      toast.success("Logged in with Google");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Google login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEmail = loginType === "email";
  const isVerifying = !isEmail && !directPhoneLogin && Boolean(otpSessionId);
  const canSubmit = isEmail || (isVerifying ? otp.length === OTP_LENGTH : mobile.length === 10);

  let submitAction = handleSendOtp;
  let submitLabel = isSubmitting ? "Sending code…" : "Send verification code";
  if (isEmail) {
    submitAction = handleCustomSignIn;
    submitLabel = isSubmitting ? "Signing in…" : "Sign in";
  } else if (directPhoneLogin) {
    submitAction = handleDirectPhoneLogin;
    submitLabel = isSubmitting ? "Signing in…" : "Continue";
  } else if (isVerifying) {
    submitAction = handleVerifyOtp;
    submitLabel = isSubmitting ? "Verifying…" : "Verify and sign in";
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isSubmitting && canSubmit) submitAction();
  };

  return (
    <section className="signin-page" aria-labelledby="signin-title">
      <div className="signin-shell">
        <nav className="signin-nav" aria-label="Sign-in navigation">
          <Link to="/" className="signin-brand">
            <span className="signin-brand-mark" aria-hidden="true"><Flame size={21} strokeWidth={1.55} /></span>
            MantraVanni
          </Link>
          <Link to="/" className="signin-back"><ArrowLeft size={16} /> Back to shop</Link>
        </nav>

        <SignInVisual />

        <div className="signin-content">
          <div className="signin-content-inner">
            <header className="signin-heading">
              <h1 id="signin-title">Welcome back<span>.</span></h1>
              <p>Sign in to your MantraVanni account.</p>
            </header>

            <div className="signin-methods" role="group" aria-label="Sign-in method">
              <button type="button" aria-pressed={!isEmail} disabled={isSubmitting} onClick={() => setLoginType("mobile")}>
                <Smartphone size={17} /> Mobile
              </button>
              <button type="button" aria-pressed={isEmail} disabled={isSubmitting} onClick={() => setLoginType("email")}>
                <Mail size={17} /> Email
              </button>
            </div>

            <form className="signin-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
              {isEmail ? (
                <>
                  <div className="signin-field">
                    <label htmlFor="signin-identifier">Email or username</label>
                    <div className="signin-input">
                      <User size={17} aria-hidden="true" />
                      <input id="signin-identifier" autoComplete="username" placeholder="Enter your email or username" value={emailOrUsername} onChange={(event) => setEmailOrUsername(event.target.value)} required />
                    </div>
                  </div>
                  <div className="signin-field">
                    <div className="signin-field-row">
                      <label htmlFor="signin-password">Password</label>
                      <Link to="/contact-us">Need help?</Link>
                    </div>
                    <div className="signin-input">
                      <Lock size={17} aria-hidden="true" />
                      <input id="signin-password" autoComplete="current-password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                      <button type="button" className="signin-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </>
              ) : isVerifying ? (
                <div className="signin-field">
                  <p className="signin-label" id="signin-otp-label">Verification code</p>
                  <p className="signin-hint" aria-live="polite">Enter the {OTP_LENGTH}-digit code sent to +91 {mobile}.</p>
                  <div className="signin-otp" role="group" aria-labelledby="signin-otp-label">
                    <OtpInput length={OTP_LENGTH} value={otp} onChange={setOtp} />
                  </div>
                  <div className="signin-field-row">
                    <button type="button" onClick={handleSendOtp} disabled={isSubmitting}>Resend code</button>
                    <button type="button" disabled={isSubmitting} onClick={() => { setOtpSessionId(null); setOtp(""); }}>Change number</button>
                  </div>
                </div>
              ) : (
                <div className="signin-field">
                  <label htmlFor="signin-mobile">Mobile number</label>
                  <div className="signin-input">
                    <span className="signin-dial-code" aria-hidden="true">+91</span>
                    <input id="signin-mobile" aria-describedby={!directPhoneLogin ? "signin-mobile-hint" : undefined} autoComplete="tel-national" inputMode="numeric" type="tel" maxLength={10} placeholder="Enter 10-digit number" value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, ""))} required />
                  </div>
                  {!directPhoneLogin && <p className="signin-hint" id="signin-mobile-hint">We’ll send a one-time code to this number.</p>}
                </div>
              )}

              <button type="submit" className="signin-submit" disabled={isSubmitting || !canSubmit}>
                {submitLabel}
                {!isSubmitting && <ArrowRight size={18} aria-hidden="true" />}
              </button>
            </form>

            <div className="signin-divider"><span>or</span></div>
            <button type="button" className="signin-google" onClick={handleGoogleLogin} disabled={isSubmitting}>
              <FcGoogle size={20} aria-hidden="true" />
              Continue with Google
            </button>

            <p className="signin-signup">New to MantraVanni? <Link to="/signup">Create an account <ArrowUpRight size={14} aria-hidden="true" /></Link></p>
          </div>
        </div>
        <p className="signin-legal">
          By continuing, you agree to our <Link to="/terms-and-conditions">Terms</Link> and <Link to="/privacy-policy">Privacy Policy</Link>.
        </p>
      </div>
    </section>
  );
};

export default SignInPage;
