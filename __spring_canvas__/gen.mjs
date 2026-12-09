import fs from "node:fs";
const mon = (id, name, type, o = {}) => ({ id, name, description: null, path: name, pathName: name, parent: null, childrenIDs: [], url: o.url || "https://", method: "GET", hostname: o.hostname || null, port: o.port || null, maxretries: 1, weight: 2000 - id * 100, active: true, forceInactive: false, type, timeout: 48, interval: o.interval || 60, retryInterval: 60, resendInterval: 0, keyword: null, expiryNotification: false, ignoreTls: false, upsideDown: false, maxredirects: 10, accepted_statuscodes: ["200-299"], tags: o.tags || [], notificationIDList: {}, maintenance: false });
const prod = (id) => [{ id: id, monitor_id: id, tag_id: 1, value: "", name: "production", color: "#059669" }];
const monitors = {
  1: mon(1, "Company Website", "http", { url: "https://example.com", tags: prod(1) }),
  2: mon(2, "API Gateway", "http", { url: "https://api.example.com/health", tags: prod(2) }),
  3: mon(3, "Primary DNS", "ping", { hostname: "ns1.example.com", interval: 120 }),
  4: mon(4, "Postgres Database", "port", { hostname: "db.internal.example.com", port: 5432 }),
  5: mon(5, "Legacy Billing API", "http", { url: "https://billing.example.com/status", tags: [{ id: 5, monitor_id: 5, tag_id: 2, value: "legacy", name: "team", color: "#D97706" }] }),
};
const beat = (m, i, status, ping, msg, imp = false) => ({ monitorID: m, status, time: `2026-03-10 09:${String(i).padStart(2, "0")}:00.000`, msg, ping, important: imp, duration: 60 });
const ok = (m, pings) => pings.map((p, i) => beat(m, i, 1, p, "200 - OK"));
const hb = {
  1: ok(1, [112, 98, 105, 120, 101, 94, 110, 99, 103, 108, 97, 115]),
  2: [...ok(2, [45, 52, 48]), beat(2, 3, 2, null, "Request timed out", true), beat(2, 4, 1, 61, "200 - OK", true), ...ok(2, [47, 44, 50, 46, 49, 45, 48]).map((b, i) => ({ ...b, time: `2026-03-10 09:${String(i + 5).padStart(2, "0")}:00.000` }))],
  3: [12, 11, 14, 12, 13, 12, 11, 12].map((p, i) => beat(3, i * 2, 1, p, "")),
  4: [4, 3, 5, 4, 4, 3, 4, 5, 4, 3].map((p, i) => beat(4, i, 1, p, "")),
  5: [...ok(5, [230, 251, 244, 238, 247, 241]), beat(5, 6, 0, null, "Request failed with status code 503", true), ...[7, 8, 9].map((i) => beat(5, i, 0, null, "Request failed with status code 503"))],
};
const stats = { 1: [105, 1, 0.9992, 0.9987], 2: [50, 0.9931, 0.9975, 0.9968], 3: [12, 1, 1, 0.9999], 4: [4, 1, 0.9998, 0.9996], 5: [242, 0.6923, 0.9441, 0.9712] };
const st = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, { avgPing: v[0], uptime24: v[1], uptime720: v[2], uptime1y: v[3] }]));
const ev = (...a) => "42" + JSON.stringify(a);
const packets = [
  "0" + JSON.stringify({ sid: "mocksid1", upgrades: [], pingInterval: 3600000, pingTimeout: 3600000, maxPayload: 1000000 }),
  '40{"sid":"sio1"}',
  ev("session", "admin"),
  ev("info", { version: "2.0.0", latestVersion: "2.0.0", isContainer: true, primaryBaseURL: "https://status.example.com", serverTimezone: "UTC", serverTimezoneOffset: "+00:00", runtime: { platform: "linux", arch: "x64" } }),
  ev("monitorList", monitors),
  ev("maintenanceList", {}), ev("notificationList", []),
  ev("statusPageList", { 1: { id: 1, slug: "status", title: "Example Status", description: null, icon: "/icon.svg", theme: "auto", published: true, showTags: false, customCSS: "", footerText: null, showPoweredBy: true, googleAnalyticsId: null, showCertificateExpiry: false } }),
  ev("proxyList", []), ev("dockerHostList", []), ev("remoteBrowserList", []), ev("monitorTypeList", {}),
  ev("heartbeatLists", hb), ev("stats", st),
];
fs.writeFileSync("__spring_canvas__/socketio-poll.json", JSON.stringify(packets.join("\u001e")));
console.log(packets.join("\u001e").length);
