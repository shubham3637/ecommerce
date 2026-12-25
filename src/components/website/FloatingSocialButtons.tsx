"use client";

import { Phone } from "lucide-react";
import { motion } from "motion/react";

function WhatsAppSvg({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.06-.1-.22-.16-.47-.29z" />
    </svg>
  );
}

function InstagramSvg({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

interface FloatingSocialButtonsProps {
  whatsappUrl: string | null;
  whatsappLabel?: string;
  instagramUrl: string | null;
  callPhone?: string | null;
}

export function FloatingSocialButtons({
  whatsappUrl,
  whatsappLabel = "Inquire on WhatsApp",
  instagramUrl,
  callPhone,
}: FloatingSocialButtonsProps) {
  const cleanPhone = (callPhone || "").replace(/[^\d+]/g, "");
  const callUrl = cleanPhone ? `tel:${cleanPhone}` : null;

  if (!whatsappUrl && !instagramUrl && !callUrl) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 9999,
      }}
      className="flex flex-col items-end gap-3.5"
    >
      {/* Floating Direct Call Button */}
      {callUrl && (
        <motion.a
          initial={{ opacity: 0, y: 18, scale: 0.7 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.38, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          href={callUrl}
          aria-label={`Call ${callPhone}`}
          className="group relative flex items-center"
        >
          <span className="pointer-events-none mr-3 hidden rounded-full bg-neutral-900/90 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 translate-x-2 sm:inline-block">
            Call {callPhone}
          </span>
          <span className="relative flex h-13 w-13 items-center justify-center rounded-full shadow-xl ring-2 ring-white transition-transform duration-200 group-hover:scale-110">
            <span
              className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-full"
              style={{
                backgroundColor: "#2563eb",
                animationDelay: "1.5s",
              }}
            />
            <span
              className="relative flex h-13 w-13 items-center justify-center rounded-full text-white"
              style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              }}
            >
              <Phone className="group-hover-wiggle h-6 w-6" />
            </span>
          </span>
        </motion.a>
      )}

      {/* Floating Instagram Button */}
      {instagramUrl && (
        <motion.a
          initial={{ opacity: 0, y: 20, scale: 0.7 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow us on Instagram"
          className="group relative flex items-center"
        >
          <span className="pointer-events-none mr-3 hidden rounded-full bg-neutral-900/90 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 translate-x-2 sm:inline-block">
            Follow on Instagram
          </span>
          <span className="relative flex h-13 w-13 items-center justify-center rounded-full shadow-xl ring-2 ring-white transition-transform duration-200 group-hover:scale-110">
            <span
              className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                animationDelay: "0.9s",
              }}
            />
            <span
              className="relative flex h-13 w-13 items-center justify-center rounded-full text-white"
              style={{
                background:
                  "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
              }}
            >
              <InstagramSvg className="group-hover-wiggle h-6 w-6" />
            </span>
          </span>
        </motion.a>
      )}

      {/* Floating WhatsApp Button */}
      {whatsappUrl && (
        <motion.a
          initial={{ opacity: 0, y: 24, scale: 0.7 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={whatsappLabel}
          className="group relative flex items-center animate-float-bob"
        >
          <span className="pointer-events-none mr-3 hidden rounded-full bg-neutral-900/90 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 translate-x-2 sm:inline-block">
            {whatsappLabel}
          </span>
          <span className="relative flex h-14 w-14 items-center justify-center rounded-full shadow-2xl shadow-[#128C7E]/45 ring-2 ring-white transition-transform duration-200 group-hover:scale-110">
            <span
              className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-full"
              style={{ backgroundColor: "#128C7E" }}
            />
            <span
              className="relative flex h-14 w-14 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: "#128C7E" }}
            >
              <WhatsAppSvg className="group-hover-wiggle h-7 w-7" />
            </span>
          </span>
        </motion.a>
      )}
    </div>
  );
}
