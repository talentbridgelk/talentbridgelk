export const MIN_REASON_LENGTH = 10;
export const MAX_REASON_LENGTH = 300;
export const MAX_FILTER_LENGTH = 80;

const MEANINGFUL_TEXT_PATTERN = /[A-Za-z]{2,}/;
const SAFE_URL_PATTERN = /^https?:\/\/.+/i;

/**
 * Validates an admin justification note (removal, rejection, or suspension).
 */
export function validateModerationReason(
  rawReason,
  minLength = MIN_REASON_LENGTH,
  maxLength = MAX_REASON_LENGTH,
) {
  const value = typeof rawReason === "string" ? rawReason.trim() : "";

  if (!value) {
    return "Please provide a clear reason before confirming this action.";
  }

  if (value.length < minLength) {
    return `Reason must be at least ${minLength} characters long.`;
  }

  if (value.length > maxLength) {
    return `Reason cannot exceed ${maxLength} characters.`;
  }

  if (!MEANINGFUL_TEXT_PATTERN.test(value)) {
    return "Reason must include descriptive words, not just numbers or symbols.";
  }

  return "";
}

/**
 * Normalizes and validates search filter text without risking regex injection.
 */
export function validateFilterQuery(rawQuery, maxLength = MAX_FILTER_LENGTH) {
  const value = typeof rawQuery === "string" ? rawQuery : "";

  if (value.length > maxLength) {
    return {
      query: value.slice(0, maxLength).trim().toLowerCase(),
      warning: `Filter text is limited to ${maxLength} characters.`,
    };
  }

  return {
    query: value.trim().toLowerCase(),
    warning: "",
  };
}

/**
 * Checks whether an action on a job listing is allowed.
 */
export function validateJobAction({ action, job, reason }) {
  if (!job) {
    return "Selected job listing could not be found.";
  }

  if (action === "remove") {
    if (job.status !== "Active") {
      return "Only active listings can be removed.";
    }
    return validateModerationReason(reason);
  }

  if (action === "restore") {
    if (job.status !== "Removed") {
      return "Only removed listings can be restored.";
    }
    return "";
  }

  return "Unsupported job moderation action.";
}

/**
 * Checks whether an employer verification action is allowed.
 */
export function validateEmployerDecision({ action, employer, reason }) {
  if (!employer) {
    return "Selected employer record could not be found.";
  }

  if (action === "verify") {
    if (employer.status === "Verified") {
      return "This employer organization is already verified.";
    }
    return "";
  }

  if (action === "reject") {
    if (employer.status === "Rejected") {
      return "This employer organization has already been rejected.";
    }
    return validateModerationReason(reason);
  }

  return "Unsupported employer verification action.";
}

/**
 * Checks whether a user account moderation action is allowed.
 * Prevents self-suspension or suspending other administrator accounts.
 */
export function validateUserAction({ action, user, reason }) {
  if (!user) {
    return "Selected user account could not be found.";
  }

  if (action === "suspend") {
    if (user.isCurrentAdmin || user.role === "Admin") {
      return "Administrator accounts are protected and cannot be suspended here.";
    }
    if (user.status === "Suspended") {
      return "This user account is already suspended.";
    }
    return validateModerationReason(reason);
  }

  if (action === "reactivate") {
    if (user.status !== "Suspended") {
      return "Only suspended accounts can be reactivated.";
    }
    return "";
  }

  return "Unsupported user moderation action.";
}

/**
 * Ensures external URLs use safe http/https protocols before rendering links.
 */
export function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!SAFE_URL_PATTERN.test(trimmed)) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Checks whether an employer contact email matches their registered website domain.
 */
export function doesEmailMatchDomain(email, website) {
  if (!email || !isSafeHttpUrl(website)) return false;

  try {
    const emailDomain = email.split("@")[1]?.trim().toLowerCase();
    const siteHost = new URL(website.trim()).hostname
      .toLowerCase()
      .replace(/^www\./, "");
    if (!emailDomain || !siteHost) return false;
    return emailDomain === siteHost || emailDomain.endsWith(`.${siteHost}`);
  } catch {
    return false;
  }
}

/**
 * Escapes CSV fields safely (RFC 4180) and neutralizes spreadsheet formula injection.
 */
export function escapeCsvCell(value) {
  const stringValue = value == null ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(stringValue)
    ? `'${stringValue}`
    : stringValue;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Builds an audit log CSV string from log entries.
 */
export function buildAuditCsv(entries) {
  const header = ["Timestamp", "Admin", "Action", "Target", "Reason / Details"]
    .map(escapeCsvCell)
    .join(",");

  const rows = (entries || []).map((entry) =>
    [
      entry.timestamp,
      entry.adminEmail,
      entry.action,
      entry.target,
      entry.reason,
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  return [header, ...rows].join("\r\n");
}
