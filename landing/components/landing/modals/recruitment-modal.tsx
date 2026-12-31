"use client"

import React, { useState } from "react"

interface RecruitmentModalProps {
  isOpen: boolean
  onClose: () => void
}

export function RecruitmentModal({ isOpen, onClose }: RecruitmentModalProps) {
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#ffffff] text-[#2a303c] rounded-[24px] max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#e2e4e8] relative animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#636b78] hover:text-[#2a303c] p-2 rounded-full hover:bg-black/5 transition-colors"
          aria-label="Close modal"
        >
          ✕
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-14 h-14 bg-[#e3f4ea] text-[#1f9d55] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
              ✓
            </div>
            <h3 className="font-heading font-extrabold text-[26px] text-[#2a303c]">
              Application Received
            </h3>
            <p className="font-body text-[15px] text-[#636b78] max-w-sm mx-auto">
              Thank you for applying to join STEM PARK. Our recruitment team will review your
              details and reach out via phone or WhatsApp.
            </p>
            <button
              onClick={() => {
                setSubmitted(false)
                onClose()
              }}
              className="mt-4 bg-[#1e2430] text-white font-bold px-6 py-3 rounded-[14px] hover:bg-[#2c3545] transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="space-y-1.5 mb-6">
              <span className="font-mono font-bold text-[12px] text-[#1f9d55] uppercase tracking-[0.5px]">
                RECRUITMENT · LIFE CAMP, ABUJA
              </span>
              <h3 className="font-heading font-extrabold text-[28px] text-[#2a303c] leading-tight">
                Join the STEM PARK team
              </h3>
              <p className="font-body text-[14px] text-[#636b78]">
                We operate 24/7 across food, sport, and hospitality. Tell us the role
                you&apos;re applying for.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-body font-medium text-[13px] text-[#2a303c] mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Ibrahim Musa"
                  className="w-full px-4 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#f7f6f3] text-[15px] focus:outline-none focus:border-[#1f9d55]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-body font-medium text-[13px] text-[#2a303c] mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="080..."
                    className="w-full px-4 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#f7f6f3] text-[15px] focus:outline-none focus:border-[#1f9d55]"
                  />
                </div>
                <div>
                  <label className="block font-body font-medium text-[13px] text-[#2a303c] mb-1">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="name@email.com"
                    className="w-full px-4 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#f7f6f3] text-[15px] focus:outline-none focus:border-[#1f9d55]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-body font-medium text-[13px] text-[#2a303c] mb-1">
                  Role Applying For
                </label>
                <select
                  defaultValue="waiter"
                  className="w-full px-4 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#f7f6f3] text-[15px] focus:outline-none focus:border-[#1f9d55]"
                >
                  <option value="chef">Kitchen / Chef / Grill Master</option>
                  <option value="waiter">Waiter / Food Runner</option>
                  <option value="bar">Bar &amp; Drinks Attendant</option>
                  <option value="pitch">Pitch &amp; Sports Coordinator</option>
                  <option value="operations">Operations / Facility Staff</option>
                  <option value="tech">Tech &amp; Engineering</option>
                </select>
              </div>

              <div>
                <label className="block font-body font-medium text-[13px] text-[#2a303c] mb-1">
                  Short Experience Note (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Tell us briefly about your experience..."
                  className="w-full px-4 py-2.5 rounded-[12px] border border-[#e2e4e8] bg-[#f7f6f3] text-[15px] focus:outline-none focus:border-[#1f9d55] resize-none"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  className="w-full bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.98] text-white font-bold text-[16px] py-4 rounded-[14px] transition-all shadow-sm"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
