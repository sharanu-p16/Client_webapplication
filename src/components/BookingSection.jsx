import React, { useState } from "react";
import { siteConfig } from "../data/siteConfig";
import { supabase } from "../lib/supabase";
import Magnetic from "./ui/Magnetic";
import FillButton from "./ui/FillButton";
import {
  Send,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Loader2,
} from "lucide-react";

const NAME_REGEX = /^[A-Za-z\s.'-]{2,60}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Returns today's date in the user's local timezone formatted as YYYY-MM-DD.
 */
function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Generates a UUID v4 identifier for client-side Supabase inserts without requiring SELECT permission.
 */
function generateBookingId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function BookingSection({ activeShootType, onShootTypeChange }) {
  const { booking, studio } = siteConfig;

  const [localShootType, setLocalShootType] = useState("wedding");
  const shootType = activeShootType || localShootType;

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    location: "",
    notes: "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingRef, setBookingRef] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const today = getTodayLocalDate();

  const handleShootTypeSelect = (id) => {
    setLocalShootType(id);
    if (onShootTypeChange) {
      onShootTypeChange(id);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    let nextValue = value;
    if (name === "phone") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    } else if (name === "location") {
      nextValue = value.slice(0, 100);
    } else if (name === "notes") {
      nextValue = value.slice(0, 500);
    }

    setFormData((prev) => ({ ...prev, [name]: nextValue }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (errorMessage) setErrorMessage("");
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const phoneDigits = formData.phone.replace(/\D/g, "");
    const trimmedEmail = formData.email.trim();
    const trimmedDate = formData.date.trim();
    const currentToday = getTodayLocalDate();

    if (!trimmedName) {
      errors.name = "Please enter your full name.";
    } else if (!NAME_REGEX.test(trimmedName)) {
      errors.name =
        "Use 2–60 letters with spaces, dots, apostrophes, or hyphens only.";
    }

    if (!INDIAN_MOBILE_REGEX.test(phoneDigits)) {
      errors.phone =
        "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
    }

    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Enter a valid email address (e.g. name@example.com).";
    }

    if (trimmedDate && trimmedDate < currentToday) {
      errors.date = "Event date cannot be in the past.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    if (!supabase) {
      setErrorMessage(
        "Database booking is temporarily unavailable. Please retry or send your details via WhatsApp below."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const bookingId = generateBookingId();
    const referenceCode = `AF-${bookingId.slice(0, 8).toUpperCase()}`;

    try {
      const client_name = formData.name.trim();
      const phone = `+91 ${formData.phone.replace(/\D/g, "").slice(0, 10)}`;
      const email = formData.email.trim() || null;
      const eventDate = formData.date.trim() || null;
      const location = formData.location.trim() || null;
      const notes = formData.notes.trim() || null;

      // Public anon visitors have INSERT-only RLS access on bookings, so do not chain .select()
      const { error } = await supabase.from("bookings").insert([
        {
          id: bookingId,
          client_name,
          phone,
          email,
          shoot_type: shootType,
          event_date: eventDate,
          location,
          notes,
        },
      ]);

      if (error) {
        console.error("Supabase booking insert error:", error);
        setErrorMessage(
          "We could not save your inquiry right now. Please try again or use the WhatsApp button below."
        );
        return;
      }

      setBookingRef(referenceCode);
      setIsSuccess(true);
    } catch (err) {
      console.error("Unexpected booking submission error:", err);
      setErrorMessage(
        "Network error while saving your inquiry. Please retry or send your details via WhatsApp below."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppSubmit = () => {
    const currentShootTypeObj = booking.shootTypes.find((s) => s.id === shootType);
    const shootLabel = currentShootTypeObj ? currentShootTypeObj.label : shootType;

    const trimmedName = formData.name.trim();
    const trimmedDate = formData.date.trim();
    const trimmedLocation = formData.location.trim();
    const phoneDigits = formData.phone.replace(/\D/g, "").slice(0, 10);
    const formattedPhone = phoneDigits ? `+91 ${phoneDigits}` : null;
    const trimmedEmail = formData.email.trim();
    const trimmedNotes = formData.notes.trim();

    const textLines = [
      `Hello ${studio.name}!`,
      `I would like to inquire about a *${shootLabel}* shoot.`,
      bookingRef ? `*Reference:* ${bookingRef}` : null,
      trimmedName ? `*Name:* ${trimmedName}` : null,
      trimmedDate ? `*Date:* ${trimmedDate}` : null,
      trimmedLocation ? `*Location:* ${trimmedLocation}` : null,
      formattedPhone ? `*Phone:* ${formattedPhone}` : null,
      trimmedEmail ? `*Email:* ${trimmedEmail}` : null,
      trimmedNotes ? `*Notes:* ${trimmedNotes}` : null,
    ].filter(Boolean);

    const message = encodeURIComponent(textLines.join("\n"));
    const waUrl = `https://wa.me/916360329031?text=${message}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleReset = () => {
    setIsSuccess(false);
    setBookingRef("");
    setFieldErrors({});
    setErrorMessage("");
    setFormData({
      name: "",
      phone: "",
      email: "",
      date: "",
      location: "",
      notes: "",
    });
  };

  const baseInputClass =
    "w-full min-h-[44px] bg-[#faf8f1] border rounded-md px-3.5 py-3 text-base md:text-sm text-[#3d3826] placeholder:text-[#85837d] focus:outline-none focus:ring-2 transition-shadow";

  const getFieldClassName = (fieldName) =>
    `${baseInputClass} ${
      fieldErrors[fieldName]
        ? "border-[#cb6441] focus:ring-[#cb6441]"
        : "border-[#b4b1a3] focus:ring-[#1b7ede]"
    }`;

  return (
    <section
      id="booking"
      className="relative z-10 bg-[#faf8f1] border-t border-[#d9d8d0] shadow-[0_24px_60px_rgba(20,20,19,0.18)] scroll-mt-20"
    >
      <div id="book" className="-top-20 relative" />

      <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-28">
        {/* Asymmetric Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 md:mb-14">
          <div className="lg:col-span-7 text-left">
            <span className="font-mono text-xs text-[#85837d] block mb-2.5">
              05 / Booking
            </span>
            <h2 className="font-display font-semibold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.12] text-[#3d3826]">
              {booking.title}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:self-end text-left">
            <p className="font-serif text-base md:text-lg leading-[1.65] text-[#525044] max-w-[46ch]">
              {booking.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Form Card (8 Columns) */}
          <div className="lg:col-span-8 p-6 sm:p-8 rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] shadow-[0_1px_3px_rgba(61,56,38,0.06)] text-left">
            {isSuccess ? (
              <div className="py-8 flex flex-col items-start text-left">
                <div className="w-12 h-12 rounded-md bg-[#f4997b]/30 border border-[#cb6441]/30 flex items-center justify-center text-[#cb6441] mb-5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                {bookingRef && (
                  <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-[#d9d8d0] bg-[#ede8d9] px-3 py-1.5 font-mono text-xs text-[#3d3826]">
                    <span className="text-[#85837d] uppercase tracking-[0.12em]">
                      Ref
                    </span>
                    <span className="font-semibold text-[#cb6441]">
                      {bookingRef}
                    </span>
                  </div>
                )}

                <h3 className="font-display font-semibold text-2xl sm:text-3xl text-[#3d3826] mb-3">
                  Thank you, {formData.name.trim() || "friend"}
                </h3>
                <p className="font-serif text-sm sm:text-base text-[#525044] max-w-[52ch] mb-7 leading-[1.65]">
                  Your inquiry has been saved to Arun Films&apos; studio database. We review every shoot personally and respond within 24 hours—or send the same details on WhatsApp below for an instant reply.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleWhatsAppSubmit}
                    className="group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#cb6441] text-white hover:bg-[#b55535] hover:-translate-y-[1px] hover:shadow-[0_6px_18px_rgba(203,100,65,0.24)] active:translate-y-0 active:scale-[0.98] font-sans font-medium text-sm transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
                  >
                    <MessageCircle className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
                    <span>Send Details via WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#e7e4dd] text-[#3d3826] border border-[#d9d8d0] hover:bg-[#dfdacf] hover:border-[#b4b1a3] hover:-translate-y-[1px] active:scale-[0.98] font-sans font-medium text-sm transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-rotate-45" />
                    <span>Submit another inquiry</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Shoot Type Selector */}
                <div>
                  <label className="text-xs font-mono text-[#85837d] block mb-3">
                    Shoot Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {booking.shootTypes.map((type) => {
                      const isSelected = shootType === type.id;
                      return (
                        <button
                          type="button"
                          key={type.id}
                          onClick={() => handleShootTypeSelect(type.id)}
                          className={`px-4 py-2 rounded-md text-sm font-sans font-medium border cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1] ${
                            isSelected
                              ? "bg-[#cb6441] text-white border-[#cb6441] shadow-[0_4px_12px_rgba(203,100,65,0.2)]"
                              : "bg-[#e7e4dd] text-[#3d3826] border-[#d9d8d0] hover:bg-[#dfdacf] hover:border-[#b4b1a3] hover:-translate-y-[1px] active:scale-[0.98]"
                          }`}
                        >
                          {type.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="text-xs font-mono text-[#85837d] block mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Aarav Kulkarni"
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={getFieldClassName("name")}
                    />
                    {fieldErrors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-[#b5472a] font-sans">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="text-xs font-mono text-[#85837d] block mb-2"
                    >
                      Phone / WhatsApp *
                    </label>
                    <div
                      className={`flex items-stretch w-full min-h-[44px] bg-[#faf8f1] border rounded-md overflow-hidden transition-shadow focus-within:ring-2 ${
                        fieldErrors.phone
                          ? "border-[#cb6441] focus-within:ring-[#cb6441]"
                          : "border-[#b4b1a3] focus-within:ring-[#1b7ede]"
                      }`}
                    >
                      <span className="inline-flex items-center px-3 bg-[#ede8d9] border-r border-[#d9d8d0] font-mono text-xs font-medium text-[#3d3826] select-none shrink-0">
                        +91
                      </span>
                      <input
                        id="booking-phone"
                        type="tel"
                        name="phone"
                        inputMode="numeric"
                        maxLength={10}
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="9876543210"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        className="w-full min-h-[44px] bg-transparent px-3.5 py-3 text-base md:text-sm text-[#3d3826] placeholder:text-[#85837d] focus:outline-none"
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p role="alert" className="mt-1.5 text-xs text-[#b5472a] font-sans">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-email"
                      className="text-xs font-mono text-[#85837d] block mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="oneclickproduction13@gmail.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={getFieldClassName("email")}
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-[#b5472a] font-sans">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-date"
                      className="text-xs font-mono text-[#85837d] block mb-2"
                    >
                      Event Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      name="date"
                      min={today}
                      value={formData.date}
                      onChange={handleInputChange}
                      aria-invalid={Boolean(fieldErrors.date)}
                      className={getFieldClassName("date")}
                    />
                    {fieldErrors.date && (
                      <p role="alert" className="mt-1.5 text-xs text-[#b5472a] font-sans">
                        {fieldErrors.date}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-location"
                      className="text-xs font-mono text-[#85837d] block mb-2"
                    >
                      Location
                    </label>
                    <input
                      id="booking-location"
                      type="text"
                      name="location"
                      maxLength={100}
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g. Hubballi–Dharwad, Karnataka"
                      className={getFieldClassName("location")}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="booking-notes"
                        className="text-xs font-mono text-[#85837d]"
                      >
                        Message
                      </label>
                      <span className="text-[11px] font-mono text-[#85837d] tabular-nums">
                        {formData.notes.length} / 500
                      </span>
                    </div>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      name="notes"
                      maxLength={500}
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Tell us about your event, dates, and vision..."
                      className={`${getFieldClassName("notes")} resize-none`}
                    />
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3.5 rounded-md bg-[#f4997b]/25 border border-[#cb6441]/50 text-[#3c1c11] text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[#cb6441] shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Dual Action Buttons */}
                <div className="pt-4 flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-[#d9d8d0]">
                  <Magnetic className="w-full sm:w-auto">
                    <FillButton
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saving inquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                          <span>Send Shoot Inquiry</span>
                        </>
                      )}
                    </FillButton>
                  </Magnetic>

                  <button
                    type="button"
                    onClick={handleWhatsAppSubmit}
                    className="group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#e7e4dd] text-[#3d3826] border border-[#d9d8d0] hover:bg-[#dfdacf] hover:border-[#b4b1a3] hover:-translate-y-[1px] active:scale-[0.98] font-sans font-medium text-sm transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#cb6441] transition-transform duration-200 group-hover:scale-110" />
                    <span>Send Details via WhatsApp</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Contact Side Panel (4 Columns) */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="p-6 rounded-[10px] border border-[#d9d8d0] bg-[#fcfcfc] shadow-[0_1px_3px_rgba(61,56,38,0.06)] space-y-5 text-left">
              <div>
                <span className="text-xs font-mono text-[#85837d] block mb-1">
                  Arun Films
                </span>
                <h3 className="font-display font-semibold text-xl text-[#3d3826]">
                  Direct Contact
                </h3>
              </div>

              <div className="space-y-3">
                {/* Both Clickable Phone Numbers */}
                <div className="flex items-start gap-3.5 p-3 rounded-md bg-[#faf8f1] border border-[#d9d8d0]">
                  <div className="w-8 h-8 rounded-md bg-[#ede8d9] flex items-center justify-center text-[#cb6441] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-mono block text-[#85837d]">
                      Phone
                    </span>
                    <a
                      href={studio.phoneHref}
                      className="font-sans text-sm font-medium text-[#3d3826] hover:text-[#cb6441] transition-colors"
                    >
                      {studio.phone}
                    </a>
                    <a
                      href={studio.secondaryPhoneHref}
                      className="font-sans text-sm font-medium text-[#3d3826] hover:text-[#cb6441] transition-colors"
                    >
                      {studio.secondaryPhone}
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <a
                  href={studio.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3.5 p-3 rounded-md bg-[#faf8f1] border border-[#d9d8d0] hover:border-[#cb6441]/60 transition-colors"
                >
                  <div className="w-8 h-8 rounded-md bg-[#ede8d9] flex items-center justify-center text-[#cb6441] shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-mono block text-[#85837d]">
                      WhatsApp
                    </span>
                    <span className="font-sans text-sm font-medium text-[#3d3826]">
                      {studio.phone}
                    </span>
                  </div>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${studio.email}`}
                  className="flex items-center gap-3.5 p-3 rounded-md bg-[#faf8f1] border border-[#d9d8d0] hover:border-[#cb6441]/60 transition-colors"
                >
                  <div className="w-8 h-8 rounded-md bg-[#ede8d9] flex items-center justify-center text-[#cb6441] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-mono block text-[#85837d]">
                      Email
                    </span>
                    <span className="font-sans text-sm font-medium text-[#3d3826] truncate block">
                      {studio.email}
                    </span>
                  </div>
                </a>

                {/* Instagram */}
                <a
                  href={studio.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3.5 p-3 rounded-md bg-[#faf8f1] border border-[#d9d8d0] hover:border-[#cb6441]/60 transition-colors"
                >
                  <div className="w-8 h-8 rounded-md bg-[#ede8d9] flex items-center justify-center text-[#cb6441] shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-xs font-mono block text-[#85837d]">
                      Instagram
                    </span>
                    <span className="font-sans text-sm font-medium text-[#3d3826]">
                      {studio.instagram}
                    </span>
                  </div>
                </a>

                {/* Location */}
                <div className="flex items-center gap-3.5 p-3 rounded-md bg-[#faf8f1] border border-[#d9d8d0]">
                  <div className="w-8 h-8 rounded-md bg-[#ede8d9] flex items-center justify-center text-[#cb6441] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-mono block text-[#85837d]">
                      Location
                    </span>
                    <span className="font-sans text-sm font-medium text-[#3d3826]">
                      {studio.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#d9d8d0] flex items-center gap-2.5 text-xs text-[#85837d] font-mono">
                <span className="w-2 h-2 rounded-full bg-[#cb6441]" />
                <span>{studio.responseTime}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
