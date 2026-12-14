const now = Date.now();
const fmt = (t) => new Date(t).toISOString().replace("T", " ").replace("Z", "");
const mk = (id, name, type, extra = {}) => ({
    id, name, description: null, pathName: name, parent: null, childrenIDs: [], url: "https://", method: "GET",
    hostname: null, port: null, maxretries: 0, weight: 2000, active: true, forceInactive: false, type,
    timeout: 48, interval: 60, retryInterval: 60, resendInterval: 0, keyword: null, expiryNotification: false,
    ignoreTls: false, upsideDown: false, maxredirects: 10, accepted_statuscodes: ["200-299"],
    dns_resolve_type: "A", dns_resolve_server: "1.1.1.1", tags: [], maintenance: false,
    includeSensitiveData: true, path: [name], notificationIDList: {}, ...extra,
});
const tag = (id, mid, name, color, value = "") => ({ id, monitor_id: mid, tag_id: id, value, name, color });
const list = [
    mk(1, "Company Website", "http", { url: "https://example.com", tags: [tag(1, 1, "Production", "#059669")] }),
    mk(2, "API Gateway", "http", { url: "https://api.example.com/health", tags: [tag(1, 2, "Production", "#059669")] }),
    mk(3, "Customer Portal", "keyword", { url: "https://portal.example.com", keyword: "Sign in" }),
    mk(4, "Primary DNS", "dns", { hostname: "example.com", port: 53 }),
    mk(5, "Database Server", "port", { hostname: "db.internal.example.com", port: 5432, tags: [tag(2, 5, "Internal", "#4B5563")] }),
    mk(6, "Mail Server", "ping", { hostname: "mail.example.com" }),
    mk(7, "Staging Environment", "http", { url: "https://staging.example.com", tags: [tag(3, 7, "Staging", "#D97706")] }),
    mk(8, "Legacy Billing", "http", { url: "https://billing.example.com" }),
];
export const monitorList = Object.fromEntries(list.map((m) => [m.id, m]));
const pings = { 1: 120, 2: 85, 3: 240, 4: 25, 5: 12, 6: 40, 7: 310, 8: 0 };
const beats = {};
for (const m of list) {
    const arr = [];
    for (let i = 49; i >= 0; i--) {
        let status = 1;
        if (m.id === 8) status = i < 12 ? 0 : 1;
        if (m.id === 7 && i === 20) status = 2;
        const ping = status === 0 ? null : Math.round(pings[m.id] * (0.8 + ((i * 7 + m.id * 3) % 10) / 25));
        arr.push({ id: m.id * 100 + i, monitorID: m.id, status, time: fmt(now - i * 60000), msg: status === 0 ? "Request failed with status code 503" : status === 2 ? "Pending: timeout" : "200 - OK", ping, important: false, duration: 60, down_count: 0, retries: 0 });
    }
    beats[m.id] = arr;
}
export const heartbeatLists = beats;
export const stats = Object.fromEntries(list.map((m) => [m.id, m.id === 8 ? { avgPing: null, uptime24: 0.76, uptime720: 0.94, uptime1y: 0.97 } : { avgPing: pings[m.id], uptime24: m.id === 7 ? 0.99 : 1, uptime720: 0.998, uptime1y: 0.9993 }]));
export const info = {
    version: "2.0.2", latestVersion: "2.0.2", isContainer: false, dbType: "sqlite", primaryBaseURL: "",
    serverTimezone: "UTC", serverTimezoneOffset: "+00:00", runtime: { platform: "linux", nodeVersion: "22.0.0" },
};
