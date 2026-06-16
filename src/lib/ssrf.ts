/**
 * Lightweight guard for the outbound proxy. The /api/send route will fetch any
 * URL a user pastes, so we block obvious attempts to reach internal/loopback/
 * cloud-metadata addresses. This is a best-effort check on the URL itself — it
 * does not resolve DNS — which is appropriate for a low-risk public webhook
 * tester that only forwards a single request and returns the response.
 */

export interface HostCheck {
  allowed: boolean;
  reason?: string;
}

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "ip6-localhost",
  "ip6-loopback",
  "metadata",
  "metadata.google.internal",
]);

function isPrivateIpv4(host: string): boolean {
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some((n) => n > 255)) return false;
  const [a, b] = o;
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 169 && b === 254) return true; // link-local + 169.254.169.254 metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  return false;
}

function isPrivateIpv6(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "::1" || h === "::") return true;
  if (h.startsWith("fe80")) return true; // link-local
  if (h.startsWith("fc") || h.startsWith("fd")) return true; // unique local
  if (h.startsWith("::ffff:")) {
    // IPv4-mapped IPv6
    return isPrivateIpv4(h.slice("::ffff:".length));
  }
  return false;
}

export function checkHostAllowed(rawUrl: string): HostCheck {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { allowed: false, reason: "Invalid URL." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { allowed: false, reason: "Only http and https URLs are allowed." };
  }

  const host = parsed.hostname.toLowerCase();

  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith(".localhost") || host.endsWith(".internal")) {
    return { allowed: false, reason: "Requests to internal hosts are not allowed." };
  }
  if (isPrivateIpv4(host) || isPrivateIpv6(host)) {
    return { allowed: false, reason: "Requests to private or loopback addresses are not allowed." };
  }

  return { allowed: true };
}
