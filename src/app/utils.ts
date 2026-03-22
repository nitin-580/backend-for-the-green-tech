export const extractArray = (payload: unknown): any[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const keys = [
      "data",
      "items",
      "results",
      "listings",
      "rewards",
      "leaderboard",
      "repairs",
      "recycling",
      "devices",
      "assigned",
      "nearbyPickups",
      "wallet"
    ];

    for (const key of keys) {
      if (Array.isArray(record[key])) {
        return record[key] as any[];
      }
    }

    if (record.data && typeof record.data === "object") {
      return extractArray(record.data);
    }
  }

  return [];
};

export const extractObject = <T,>(payload: unknown): T => {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;

    if (record.data && typeof record.data === "object" && !Array.isArray(record.data)) {
      return record.data as T;
    }

    return payload as T;
  }

  return {} as T;
};

export const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return "";
};

export const pickNumber = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }

  return 0;
};

export const formatCurrency = (value: unknown): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(pickNumber(value));

export const formatNumber = (value: unknown): string =>
  new Intl.NumberFormat("en-IN").format(pickNumber(value));

export const formatMetricValue = (value: unknown): string => {
  if (typeof value === "number") {
    return formatNumber(value);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) {
      return "-";
    }

    if (!Number.isNaN(Number(trimmed))) {
      return formatNumber(trimmed);
    }

    return trimmed;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return "-";
};

export const getStoredRole = (): string => localStorage.getItem("userRole") || "USER";

export const getDefaultRouteByRole = (role: string): string => (role === "COLLECTOR" ? "/" : "/");

export const getFallbackRouteByRole = (role: string): string => (role === "COLLECTOR" ? "/" : "/");

export const getApiOrigin = (): string => API_ORIGIN;

export const formatDate = (value: unknown): string => {
  const text = pickString(value);

  if (!text) {
    return "-";
  }

  const date = new Date(text);

  if (Number.isNaN(date.getTime())) {
    return text;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

export const getErrorMessage = (error: unknown): string =>
  error instanceof Error
    ? /failed to fetch|networkerror|load failed/i.test(error.message)
      ? "Unable to reach the backend right now. Check that the server is running and try again."
      : error.message
    : "Something went wrong.";

export const labelize = (value: unknown): string =>
  pickString(value)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (match) => match.toUpperCase());

export const statusTone = (status: string): string => {
  const normalized = status.toUpperCase();

  if (normalized.includes("COMPLETE") || normalized.includes("VERIFIED")) {
    return "success";
  }

  if (normalized.includes("PICKED") || normalized.includes("PROGRESS") || normalized.includes("ACCEPT")) {
    return "info";
  }

  if (normalized.includes("RECYCLE") || normalized.includes("PENDING") || normalized.includes("SUBMITTED") || normalized.includes("MARKET")) {
    return "warning";
  }

  if (normalized.includes("REJECT") || normalized.includes("CANCEL") || normalized.includes("FAIL") || normalized.includes("REVIEW")) {
    return "danger";
  }

  return "neutral";
};

const API_ORIGIN = "http://localhost:3000";
