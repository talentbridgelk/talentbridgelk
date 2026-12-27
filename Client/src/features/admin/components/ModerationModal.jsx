import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  MAX_REASON_LENGTH,
  MIN_REASON_LENGTH,
  doesEmailMatchDomain,
  isSafeHttpUrl,
  validateModerationReason,
} from "../data/adminValidation.js";

export function ModerationActionModal({
  isOpen,
  title,
  description,
  targetName,
  targetMeta,
  confirmLabel,
  presets = [],
  onCancel,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  function handleReasonChange(event) {
    setReason(event.target.value);
    if (error) {
      setError("");
    }
  }

  function handlePresetClick(preset) {
    setReason(preset);
    if (error) {
      setError("");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateModerationReason(reason);
    if (validationError) {
      setError(validationError);
      return;
    }

    onConfirm(reason.trim());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="moderation-modal-title"
        className="w-full max-w-lg rounded-2xl border border-[#2c293e] bg-[#161522] p-6 text-slate-100 shadow-2xl shadow-black/60"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-rose-500/30 bg-rose-950/60 text-rose-300">
              <AlertTriangle size={18} />
            </span>

            <div>
              <h2
                id="moderation-modal-title"
                className="text-lg font-semibold text-[#faf9ff]"
              >
                {title}
              </h2>
              <p className="mt-1 text-sm text-[#b1afc5]">{description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-[#2c293e] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <X size={18} />
          </button>
        </div>

        {/* Target summary */}
        <div className="mt-4 rounded-xl border border-[#2c293e] bg-[#0d0c15] px-4 py-3">
          <p className="text-sm font-semibold text-white">{targetName}</p>
          {targetMeta && (
            <p className="mt-0.5 text-xs text-[#b1afc5]">{targetMeta}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {presets.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-slate-400">
                Quick reason templates
              </p>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const isActive = reason.trim() === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-violet-400 ${
                        isActive
                          ? "border-violet-500/60 bg-violet-500/20 text-violet-200"
                          : "border-[#2c293e] bg-[#0d0c15] text-slate-300 hover:border-violet-500/40 hover:text-white"
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="moderation-reason-input"
                className="text-sm font-medium text-slate-200"
              >
                Reason for audit log
              </label>
              <span
                className={`text-xs tabular-nums ${
                  reason.trim().length > MAX_REASON_LENGTH
                    ? "text-rose-400"
                    : "text-slate-500"
                }`}
              >
                {reason.trim().length}/{MAX_REASON_LENGTH}
              </span>
            </div>

            <textarea
              id="moderation-reason-input"
              rows={3}
              value={reason}
              onChange={handleReasonChange}
              placeholder={`Enter at least ${MIN_REASON_LENGTH} characters explaining this decision...`}
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? "moderation-reason-error" : "moderation-reason-hint"
              }
              autoFocus
              className={`w-full resize-none rounded-xl border bg-[#0d0c15] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 transition focus-visible:ring-2 ${
                error
                  ? "border-rose-500/70 focus:border-rose-500 focus-visible:ring-rose-500/30"
                  : "border-[#2c293e] focus:border-violet-500 focus-visible:ring-violet-500/40"
              }`}
            />

            {error ? (
              <p
                id="moderation-reason-error"
                role="alert"
                className="mt-1.5 text-xs text-rose-400"
              >
                {error}
              </p>
            ) : (
              <p
                id="moderation-reason-hint"
                className="mt-1.5 text-xs text-slate-500"
              >
                This reason is recorded in the platform audit log export.
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-[#2c293e] bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl border border-rose-500/30 bg-rose-900/70 px-4 py-2.5 text-sm font-semibold text-rose-100 transition hover:bg-rose-800/80 focus-visible:outline-2 focus-visible:outline-rose-400"
            >
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EmployerReviewModal({
  employer,
  onClose,
  onVerify,
  onOpenReject,
}) {
  useEffect(() => {
    if (!employer) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [employer, onClose]);

  if (!employer) return null;

  const hasSafeWebsite = isSafeHttpUrl(employer.website);
  const domainMatches = doesEmailMatchDomain(employer.email, employer.website);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employer-review-title"
        className="w-full max-w-lg rounded-2xl border border-[#2c293e] bg-[#161522] p-6 text-slate-100 shadow-2xl shadow-black/60"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
              <Building2 size={18} />
            </span>

            <div>
              <h2
                id="employer-review-title"
                className="text-lg font-semibold text-[#faf9ff]"
              >
                {employer.name}
              </h2>
              <p className="mt-0.5 text-sm text-[#b1afc5]">
                {employer.industry} • Reg. No: {employer.registrationNo}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-[#2c293e] hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <X size={18} />
          </button>
        </div>

        <dl className="mt-5 space-y-3 rounded-xl border border-[#2c293e] bg-[#0d0c15] p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-slate-400">
              <Mail size={14} /> Contact email
            </dt>
            <dd className="font-medium text-white">{employer.email}</dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-slate-400">
              <MapPin size={14} /> Location
            </dt>
            <dd className="text-slate-200">{employer.location}</dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-slate-400">
              <Globe size={14} /> Website
            </dt>
            <dd>
              {hasSafeWebsite ? (
                <a
                  href={employer.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-violet-300 hover:text-violet-200"
                >
                  {employer.website.replace(/^https?:\/\//i, "")}
                  <ExternalLink size={13} />
                </a>
              ) : (
                <span className="text-slate-500">Not provided</span>
              )}
            </dd>
          </div>

          <div className="border-t border-[#2c293e] pt-3">
            {domainMatches ? (
              <p className="flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 size={14} />
                Contact email domain matches the registered website domain.
              </p>
            ) : (
              <p className="flex items-center gap-2 text-xs text-amber-300">
                <ShieldAlert size={14} />
                Manual check recommended: email domain does not match website.
              </p>
            )}
          </div>
        </dl>

        {employer.decisionReason && (
          <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-950/40 px-4 py-3 text-xs text-rose-200">
            <span className="font-semibold">Recorded note:</span>{" "}
            {employer.decisionReason}
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#2c293e] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            Close
          </button>

          {employer.status !== "Rejected" && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReject(employer);
              }}
              className="rounded-xl border border-rose-500/30 bg-rose-950/70 px-4 py-2.5 text-sm font-semibold text-rose-200 transition hover:bg-rose-900/80 focus-visible:outline-2 focus-visible:outline-rose-400"
            >
              Reject
            </button>
          )}

          {employer.status !== "Verified" && (
            <button
              type="button"
              onClick={() => {
                onVerify(employer);
                onClose();
              }}
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-violet-300"
            >
              Verify organization
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
