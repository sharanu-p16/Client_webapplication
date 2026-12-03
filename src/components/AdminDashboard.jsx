import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

const STATUS_OPTIONS = ["New", "Contacted", "Confirmed", "Completed"];
const FILTER_OPTIONS = ["All", ...STATUS_OPTIONS];

const ACTIVE_STEPPER_STYLES = {
  New: "bg-[#cb6441]/15 text-[#cb6441] border-[#cb6441]/30 shadow-xs",
  Contacted: "bg-amber-100/80 text-amber-900 border-amber-300/70 shadow-xs",
  Confirmed:
    "bg-emerald-100/80 text-emerald-900 border-emerald-300/70 shadow-xs",
  Completed: "bg-[#3d3826] text-[#faf8f1] border-[#3d3826] shadow-xs",
};

function normalizeStatus(status) {
  return STATUS_OPTIONS.includes(status) ? status : "New";
}

function formatReferenceCode(id) {
  if (!id) return "AF-UNKNOWN";
  return `AF-${String(id).slice(0, 8).toUpperCase()}`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function formatEventDate(value) {
  if (!value) return "Not specified";
  const parsed = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function buildContactLinks(phoneRaw, clientName, refCode) {
  const digits = String(phoneRaw || "").replace(/\D/g, "");
  if (!digits) return { telHref: null, waHref: null };

  const intlDigits = digits.length === 10 ? `91${digits}` : digits;
  const telHref = `tel:+${intlDigits}`;
  const greeting = encodeURIComponent(
    `Hello ${clientName || "there"}, reaching out from Arun Films regarding your booking inquiry (${refCode}).`
  );
  const waHref = `https://wa.me/${intlDigits}?text=${greeting}`;

  return { telHref, waHref };
}

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Dashboard bookings state
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [savingStatusId, setSavingStatusId] = useState(null);
  const [savedStatusId, setSavedStatusId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const savedTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const missingSupabaseMessage =
    "Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable Studio Admin.";

  // Auth lifecycle: check active session + subscribe to changes
  useEffect(() => {
    if (!supabase) return undefined;

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          setLoginError(error.message || "Unable to verify session.");
        }
        const activeSession = data?.session ?? null;
        if (activeSession) {
          setLoadingBookings(true);
        }
        setSession(activeSession);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      if (nextSession) {
        setLoadingBookings(true);
      } else {
        setBookings([]);
        setConfirmDeleteId(null);
        setSavedStatusId(null);
        setDashboardError("");
        setLoadingBookings(false);
      }
      setSession(nextSession ?? null);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const loadBookingsFromSupabase = useCallback(async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return {
        data: null,
        error: error.message || "Could not load bookings from Supabase.",
      };
    }
    return {
      data: Array.isArray(data) ? data : [],
      error: null,
    };
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return undefined;

    let cancelled = false;
    loadBookingsFromSupabase()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setDashboardError(error);
        } else {
          setBookings(data);
          setDashboardError("");
        }
        setLoadingBookings(false);
      })
      .catch(() => {
        if (cancelled) return;
        setDashboardError("Network error while fetching booking inquiries.");
        setLoadingBookings(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, loadBookingsFromSupabase]);

  const fetchBookings = useCallback(async () => {
    if (!supabase || loadingBookings) return;

    setLoadingBookings(true);
    setDashboardError("");

    try {
      const { data, error } = await loadBookingsFromSupabase();
      if (error) {
        setDashboardError(error);
        return;
      }
      setBookings(data);
    } catch {
      setDashboardError("Network error while fetching booking inquiries.");
    } finally {
      setLoadingBookings(false);
    }
  }, [loadBookingsFromSupabase, loadingBookings]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (isSigningIn) return;

    if (!supabase) {
      setLoginError(missingSupabaseMessage);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setLoginError("Please enter your admin email address.");
      return;
    }
    if (!password) {
      setLoginError("Please enter your password.");
      return;
    }

    setIsSigningIn(true);
    setLoginError("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setLoginError(error.message || "Invalid email or password.");
        return;
      }

      setPassword("");
    } catch {
      setLoginError("Unable to reach authentication service. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    setDashboardError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setDashboardError(error.message || "Failed to sign out cleanly.");
      }
    } catch {
      setDashboardError("Network error while signing out.");
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    if (!supabase || savingStatusId === bookingId) return;

    const currentItem = bookings.find((item) => item.id === bookingId);
    if (currentItem && normalizeStatus(currentItem.status) === newStatus) {
      return;
    }

    setSavingStatusId(bookingId);
    setDashboardError("");

    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: newStatus })
        .eq("id", bookingId);

      if (error) {
        setDashboardError(
          error.message || "Failed to update booking status. Please try again."
        );
        return;
      }

      setBookings((prev) =>
        prev.map((item) =>
          item.id === bookingId ? { ...item, status: newStatus } : item
        )
      );

      setSavedStatusId(bookingId);
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = setTimeout(() => {
        setSavedStatusId(null);
      }, 2000);
    } catch {
      setDashboardError("Network error while updating booking status.");
    } finally {
      setSavingStatusId(null);
    }
  };

  const handleConfirmDelete = async (bookingId) => {
    if (!supabase || deletingId === bookingId) return;

    setDeletingId(bookingId);
    setDashboardError("");

    try {
      const { error } = await supabase
        .from("bookings")
        .delete()
        .eq("id", bookingId);

      if (error) {
        setDashboardError(
          error.message || "Failed to delete booking inquiry. Please try again."
        );
        return;
      }

      setBookings((prev) => prev.filter((item) => item.id !== bookingId));
      setConfirmDeleteId(null);
    } catch {
      setDashboardError("Network error while deleting booking inquiry.");
    } finally {
      setDeletingId(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = {
      All: bookings.length,
      New: 0,
      Contacted: 0,
      Confirmed: 0,
      Completed: 0,
    };
    bookings.forEach((b) => {
      const status = normalizeStatus(b.status);
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const normalizedStatus = normalizeStatus(b.status);
      if (statusFilter !== "All" && normalizedStatus !== statusFilter) {
        return false;
      }
      if (!needle) return true;

      const refCode = formatReferenceCode(b.id).toLowerCase();
      return (
        refCode.includes(needle) ||
        String(b.client_name || "").toLowerCase().includes(needle) ||
        String(b.phone || "").toLowerCase().includes(needle) ||
        String(b.email || "").toLowerCase().includes(needle) ||
        String(b.shoot_type || "").toLowerCase().includes(needle) ||
        String(b.location || "").toLowerCase().includes(needle)
      );
    });
  }, [bookings, statusFilter, searchQuery]);

  // Session Loading View
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#faf8f1] text-[#3d3826] flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-8 text-center shadow-[0_6px_24px_rgba(61,56,38,0.06)]">
          <Loader2 className="w-6 h-6 animate-spin text-[#cb6441] mx-auto mb-3" />
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#85837d]">
            Checking studio session...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated Studio Login View
  if (!session) {
    return (
      <div className="min-h-screen bg-[#faf8f1] text-[#3d3826] selection:bg-[#f4997b]/40 selection:text-[#3c1c11] flex flex-col items-center justify-center px-5 py-12">
        <div className="film-grain" aria-hidden="true" />

        <div className="relative z-10 w-full max-w-md">
          <a
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-[#525044] hover:text-[#cb6441] transition-colors mb-5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Arun Films</span>
          </a>

          <div className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-6 sm:p-8 shadow-[0_8px_28px_rgba(61,56,38,0.08)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-md bg-[#ede8d9] border border-[#d9d8d0] flex items-center justify-center text-[#cb6441] shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#85837d] block">
                  Protected Portal
                </span>
                <h1 className="font-display font-semibold text-xl sm:text-2xl text-[#3d3826] tracking-[-0.02em]">
                  Arun Films &middot; Studio Admin
                </h1>
              </div>
            </div>

            <p className="font-serif text-sm text-[#525044] leading-[1.6] mb-6">
              Sign in with your studio credentials to review, update, and manage client shoot inquiries.
            </p>

            {!supabase && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-md bg-[#f4997b]/25 border border-[#cb6441]/50 text-[#3c1c11] text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-[#cb6441] shrink-0 mt-0.5" />
                <span>{missingSupabaseMessage}</span>
              </div>
            )}

            <form onSubmit={handleSignIn} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="font-mono text-xs text-[#85837d] block mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  placeholder="studio@arunfilms.com"
                  className="w-full min-h-[44px] bg-[#faf8f1] border border-[#b4b1a3] rounded-md px-3.5 py-2.5 text-sm text-[#3d3826] placeholder:text-[#85837d] focus:outline-none focus:ring-2 focus:ring-[#1b7ede]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="font-mono text-xs text-[#85837d] block mb-1.5"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (loginError) setLoginError("");
                    }}
                    placeholder="Enter studio password"
                    className="w-full min-h-[44px] bg-[#faf8f1] border border-[#b4b1a3] rounded-md pl-3.5 pr-11 py-2.5 text-sm text-[#3d3826] placeholder:text-[#85837d] focus:outline-none focus:ring-2 focus:ring-[#1b7ede]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 p-2 rounded-md text-[#85837d] hover:text-[#3d3826] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-md bg-[#f4997b]/25 border border-[#cb6441]/50 text-[#3c1c11] text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#cb6441] shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSigningIn || !supabase}
                className="w-full min-h-[46px] mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-[#cb6441] hover:bg-[#b55535] text-white font-sans font-medium text-sm transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fcfcfc]"
              >
                {isSigningIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Protected Studio Dashboard View
  return (
    <div className="min-h-screen bg-[#faf8f1] text-[#3d3826] selection:bg-[#f4997b]/40 selection:text-[#3c1c11]">
      <div className="film-grain" aria-hidden="true" />

      {/* Sticky Studio Top Bar */}
      <header className="sticky top-0 z-30 bg-[#faf8f1]/95 backdrop-blur-md border-b border-[#d9d8d0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display font-semibold text-base sm:text-lg text-[#3d3826] tracking-[-0.02em] truncate">
              Arun Films &middot; Studio Admin
            </span>
            {session.user?.email && (
              <span className="hidden md:inline-flex items-center rounded-md border border-[#d9d8d0] bg-[#ede8d9] px-2.5 py-1 font-mono text-[11px] text-[#525044]">
                {session.user.email}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchBookings}
              disabled={loadingBookings}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d8d0] bg-[#fcfcfc] hover:bg-[#ede8d9] px-3 py-1.5 font-sans text-xs sm:text-sm font-medium text-[#3d3826] transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#cb6441] ${
                  loadingBookings ? "animate-spin" : ""
                }`}
              />
              <span>Refresh</span>
            </button>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d8d0] bg-[#fcfcfc] hover:bg-[#ede8d9] px-3 py-1.5 font-sans text-xs sm:text-sm font-medium text-[#3d3826] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#85837d]" />
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cb6441]/40 bg-[#f4997b]/20 hover:bg-[#cb6441] hover:text-white px-3 py-1.5 font-sans text-xs sm:text-sm font-medium text-[#9c3e20] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-10 space-y-6">
        {/* Mobile Email Badge */}
        {session.user?.email && (
          <div className="md:hidden">
            <span className="inline-flex items-center rounded-md border border-[#d9d8d0] bg-[#ede8d9] px-2.5 py-1 font-mono text-[11px] text-[#525044]">
              Signed in as {session.user.email}
            </span>
          </div>
        )}

        {/* Summary KPI Strip */}
        <section
          aria-label="Booking inquiry summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          <div className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-4 sm:p-5 shadow-[0_1px_3px_rgba(61,56,38,0.05)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#85837d] block mb-1.5">
              Total Inquiries
            </span>
            <p className="font-display font-semibold text-2xl sm:text-3xl text-[#3d3826]">
              {statusCounts.All}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#cb6441]/35 bg-[#fcfcfc] p-4 sm:p-5 shadow-[0_1px_3px_rgba(61,56,38,0.05)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#cb6441] block mb-1.5">
              New
            </span>
            <p className="font-display font-semibold text-2xl sm:text-3xl text-[#3d3826]">
              {statusCounts.New}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#8aa37c]/55 bg-[#fcfcfc] p-4 sm:p-5 shadow-[0_1px_3px_rgba(61,56,38,0.05)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#334b28] block mb-1.5">
              Confirmed
            </span>
            <p className="font-display font-semibold text-2xl sm:text-3xl text-[#3d3826]">
              {statusCounts.Confirmed}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-4 sm:p-5 shadow-[0_1px_3px_rgba(61,56,38,0.05)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#525044] block mb-1.5">
              Completed
            </span>
            <p className="font-display font-semibold text-2xl sm:text-3xl text-[#3d3826]">
              {statusCounts.Completed}
            </p>
          </div>
        </section>

        {/* Filter Pills & Search Input */}
        <section className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-4 sm:p-5 shadow-[0_1px_3px_rgba(61,56,38,0.05)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((opt) => {
              const isActive = statusFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatusFilter(opt)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md font-sans text-xs sm:text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] ${
                    isActive
                      ? "bg-[#cb6441] text-white border-[#cb6441]"
                      : "bg-[#faf8f1] text-[#3d3826] border-[#d9d8d0] hover:bg-[#ede8d9]"
                  }`}
                >
                  <span>{opt}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      isActive ? "text-white/85" : "text-[#85837d]"
                    }`}
                  >
                    {statusCounts[opt] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#85837d] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, AF-ref, city..."
              aria-label="Search booking inquiries"
              className="w-full min-h-[40px] bg-[#faf8f1] border border-[#b4b1a3] rounded-md pl-9 pr-9 py-2 text-sm text-[#3d3826] placeholder:text-[#85837d] focus:outline-none focus:ring-2 focus:ring-[#1b7ede]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#85837d] hover:text-[#3d3826] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Inline Action / Fetch Error Banner */}
        {dashboardError && (
          <div
            role="alert"
            className="p-4 rounded-[10px] bg-[#f4997b]/25 border border-[#cb6441]/55 text-[#3c1c11] text-sm flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#cb6441] shrink-0" />
              <span>{dashboardError}</span>
            </div>
            <button
              type="button"
              onClick={() => setDashboardError("")}
              aria-label="Dismiss error"
              className="p-1 text-[#525044] hover:text-[#3d3826] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bookings List */}
        {loadingBookings && bookings.length === 0 ? (
          <div className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-12 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#cb6441] mx-auto mb-3" />
            <p className="font-serif text-sm text-[#525044]">
              Loading client inquiries...
            </p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-10 sm:p-12 text-center space-y-3">
            <div className="w-11 h-11 rounded-md bg-[#ede8d9] border border-[#d9d8d0] flex items-center justify-center text-[#85837d] mx-auto">
              <Inbox className="w-5 h-5" />
            </div>
            <h2 className="font-display font-semibold text-lg text-[#3d3826]">
              {bookings.length === 0
                ? "No booking inquiries yet"
                : "No matching inquiries"}
            </h2>
            <p className="font-serif text-sm text-[#525044] max-w-md mx-auto">
              {bookings.length === 0
                ? "New shoot requests submitted through the public booking form will appear here automatically."
                : "Try clearing the search query or switching to the All filter."}
            </p>
            {(statusFilter !== "All" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("All");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d8d0] bg-[#e7e4dd] hover:bg-[#dfdacf] px-4 py-2 font-sans text-xs font-medium text-[#3d3826] transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const refCode = formatReferenceCode(booking.id);
              const currentStatus = normalizeStatus(booking.status);
              const currentStageIndex = STATUS_OPTIONS.indexOf(currentStatus);
              const { telHref, waHref } = buildContactLinks(
                booking.phone,
                booking.client_name,
                refCode
              );
              const isSaving = savingStatusId === booking.id;
              const isSaved = savedStatusId === booking.id;
              const isConfirmingDelete = confirmDeleteId === booking.id;
              const isDeleting = deletingId === booking.id;

              return (
                <article
                  key={booking.id}
                  className="rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] p-5 sm:p-6 shadow-[0_1px_3px_rgba(61,56,38,0.06)] space-y-4"
                >
                  {/* Card Top Row: Reference, Shoot Type, Client & Status Controls */}
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-[#d9d8d0] pb-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md border border-[#d9d8d0] bg-[#ede8d9] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#cb6441]">
                          {refCode}
                        </span>
                        <span className="inline-flex items-center rounded-md border border-[#d9d8d0] bg-[#faf8f1] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#3d3826]">
                          {booking.shoot_type || "General"}
                        </span>
                        <span className="font-mono text-[11px] text-[#85837d]">
                          Submitted {formatDateTime(booking.created_at)}
                        </span>
                      </div>

                      <h2 className="font-display font-semibold text-xl text-[#3d3826] tracking-[-0.02em]">
                        {booking.client_name || "Unnamed Client"}
                      </h2>
                    </div>

                    {/* Right Action Strip: 4-Stage Studio CRM Status Stepper + Two-Step Safe Delete */}
                    <div className="flex flex-col items-start lg:items-end gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <div
                          role="group"
                          aria-label={`Booking status stages for ${booking.client_name || refCode}`}
                          className="inline-flex flex-wrap items-center gap-1 rounded-[8px] border border-[#d9d8d0] bg-[#faf8f1] p-1"
                        >
                          {STATUS_OPTIONS.map((stage, idx) => {
                            const isActive = currentStatus === stage;
                            const isPastStage = idx < currentStageIndex;
                            const activeClasses =
                              ACTIVE_STEPPER_STYLES[stage] ||
                              ACTIVE_STEPPER_STYLES.New;

                            return (
                              <button
                                key={stage}
                                type="button"
                                disabled={isSaving || isDeleting}
                                aria-pressed={isActive}
                                onClick={() =>
                                  handleStatusChange(booking.id, stage)
                                }
                                className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-md border font-sans text-xs font-medium transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] ${
                                  isActive
                                    ? `${activeClasses} font-semibold`
                                    : isPastStage
                                      ? "border-transparent text-[#525044] hover:text-[#3d3826] hover:bg-[#e7e4dd]/60"
                                      : "border-transparent text-[#85837d] hover:text-[#3d3826] hover:bg-[#e7e4dd]/60"
                                }`}
                              >
                                {(isActive || isPastStage) && (
                                  <Check
                                    className={`w-3 h-3 shrink-0 ${
                                      isActive
                                        ? "opacity-100"
                                        : "opacity-65 text-[#85837d]"
                                    }`}
                                  />
                                )}
                                <span>{stage}</span>
                              </button>
                            );
                          })}
                        </div>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleConfirmDelete(booking.id)}
                              className="inline-flex items-center gap-1 min-h-[34px] rounded-md bg-[#b5472a] hover:bg-[#9c381f] text-white px-3 py-1.5 font-sans text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                            >
                              {isDeleting ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span>Deleting...</span>
                                </>
                              ) : (
                                <span>Confirm Delete</span>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex items-center min-h-[34px] rounded-md border border-[#d9d8d0] bg-[#e7e4dd] hover:bg-[#dfdacf] text-[#3d3826] px-2.5 py-1.5 font-sans text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => setConfirmDeleteId(booking.id)}
                            aria-label={`Delete booking ${refCode}`}
                            className="inline-flex items-center gap-1.5 min-h-[34px] rounded-md border border-[#d9d8d0] bg-[#faf8f1] hover:border-[#b5472a]/60 hover:bg-[#f4997b]/20 hover:text-[#9c3e20] px-3 py-1.5 font-sans text-xs font-medium text-[#525044] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>

                      {(isSaving || isSaved) && (
                        <div className="min-h-[20px] flex items-center">
                          {isSaving ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#85837d]">
                              <Loader2 className="w-3 h-3 animate-spin text-[#cb6441]" />
                              <span>Updating status...</span>
                            </span>
                          ) : (
                            <span
                              role="status"
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-100/80 border border-emerald-300/70 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-900 transition-opacity duration-300"
                            >
                              Saved &#10003;
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Metadata Grid: Phone, Email, Event Date, Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                    <div className="flex items-start gap-2.5 rounded-md border border-[#d9d8d0]/80 bg-[#faf8f1] p-3">
                      <Phone className="w-4 h-4 text-[#cb6441] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#85837d] block">
                          Phone / WhatsApp
                        </span>
                        <span className="font-sans font-medium text-[#3d3826] break-all">
                          {booking.phone || "—"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-md border border-[#d9d8d0]/80 bg-[#faf8f1] p-3">
                      <Mail className="w-4 h-4 text-[#cb6441] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#85837d] block">
                          Email
                        </span>
                        {booking.email ? (
                          <a
                            href={`mailto:${booking.email}`}
                            className="font-sans font-medium text-[#3d3826] hover:text-[#cb6441] break-all transition-colors"
                          >
                            {booking.email}
                          </a>
                        ) : (
                          <span className="font-sans text-[#85837d]">
                            Not provided
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-md border border-[#d9d8d0]/80 bg-[#faf8f1] p-3">
                      <Calendar className="w-4 h-4 text-[#cb6441] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#85837d] block">
                          Event Date
                        </span>
                        <span className="font-sans font-medium text-[#3d3826]">
                          {formatEventDate(booking.event_date)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-md border border-[#d9d8d0]/80 bg-[#faf8f1] p-3">
                      <MapPin className="w-4 h-4 text-[#cb6441] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#85837d] block">
                          Location
                        </span>
                        <span className="font-sans font-medium text-[#3d3826] break-words">
                          {booking.location || "Not specified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Client Notes */}
                  {booking.notes && (
                    <div className="rounded-md border border-[#d9d8d0]/80 bg-[#faf8f1] p-3.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#85837d] block mb-1">
                        Project Notes
                      </span>
                      <p className="font-serif text-sm text-[#3d3826] leading-[1.6] whitespace-pre-wrap">
                        {booking.notes}
                      </p>
                    </div>
                  )}

                  {/* Quick Contact Actions */}
                  {(telHref || waHref) && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {telHref && (
                        <a
                          href={telHref}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d8d0] bg-[#e7e4dd] hover:bg-[#dfdacf] px-3.5 py-2 font-sans text-xs font-medium text-[#3d3826] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#cb6441]" />
                          <span>Call Client</span>
                        </a>
                      )}
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#cb6441] hover:bg-[#b55535] px-3.5 py-2 font-sans text-xs font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Client</span>
                        </a>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
