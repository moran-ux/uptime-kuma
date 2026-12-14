import fs from "node:fs";
const RS = "\x1e";
const now = Date.now();
const fmt = (t) => new Date(t).toISOString().replace("T", " ").slice(0, 19);
const mons = [
  [1, "Main Website", "http", "https://example.com", null, [2], 1],
  [2, "Production", "group", null, null, [3, 4], 1],
  [3, "API Gateway", "http", "https://api.example.com/health", 2, [], 1],
  [4, "Database Primary", "port", null, 2, [], 1],
  [5, "Legacy Billing", "http", "https://billing.example.com", null, [], 1],
  [6, "Staging Server", "ping", null, null, [], 0],
  [7, "DNS Resolver", "dns", null, null, [], 1],
];
const monitorList = {};
for (const [id, name, type, url, parent, kids, active] of mons) {
  monitorList[id] = { id, name, type, url, method: "GET", hostname: type === "port" ? "db.example.com" : null, port: type === "port" ? 5432 : null, interval: 60, retryInterval: 60, resendInterval: 0, maxretries: 0, active: !!active, forceInactive: !active, parent, childrenIDs: kids, pathName: parent ? "Production / " + name : name, tags: id === 1 ? [{ id: 1, monitor_id: 1, tag_id: 1, name: "web", color: "#4B5563", value: "" }] : [], maintenance: false, weight: 1000, description: null, accepted_statuscodes: ["200-299"], notificationIDList: {}, includeSensitiveData: true };
}
const beats = {}; const stats = {}; let bid = 1;
for (const [id, , type, , , , active] of mons) {
  if (type === "group" && false) continue;
  if (!active) { beats[id] = []; continue; }
  const arr = [];
  for (let i = 40; i >= 1; i--) {
    let status = 1;
    if (id === 5 && i <= 6) status = 0;
    if (id === 3 && i === 12) status = 0;
    arr.push({ id: bid++, monitorID: id, status, time: fmt(now - i * 60000), msg: status ? "200 - OK" : "Request failed with status code 503", ping: status ? 40 + ((id * 17 + i * 13) % 120) : null, important: false, duration: 60, down_count: 0 });
  }
  beats[id] = arr;
  stats[id] = { avgPing: 80 + id * 7, uptime24: id === 5 ? 0.82 : id === 3 ? 0.992 : 1, uptime720: id === 5 ? 0.91 : 0.9985, uptime1y: 0.9971 };
}
const imp = [
  { id: 901, monitorID: 5, status: 0, time: fmt(now - 6 * 60000), msg: "Request failed with status code 503", important: true },
  { id: 902, monitorID: 3, status: 1, time: fmt(now - 11 * 60000), msg: "200 - OK", important: true },
  { id: 903, monitorID: 3, status: 0, time: fmt(now - 12 * 60000), msg: "Request failed with status code 502", important: true },
  { id: 904, monitorID: 4, status: 1, time: fmt(now - 3 * 3600000), msg: "TCP connection OK", important: true },
  { id: 905, monitorID: 1, status: 1, time: fmt(now - 26 * 3600000), msg: "200 - OK", important: true },
];
const ev = (name, ...args) => "42" + JSON.stringify([name, ...args]);
const sid = "SPRINGSID0000000001";
const pk = [
  "40" + JSON.stringify({ sid }),
  ev("info", { version: "3.0.0-beta.4", latestVersion: "3.0.0-beta.4", isContainer: false, primaryBaseURL: "", serverTimezone: "UTC", serverTimezoneOffset: "+00:00", runtime: { platform: "linux", arch: "x64" } }),
  ev("session", "admin"),
  ev("monitorTypeList", {}),
  ev("maintenanceList", {}),
  ev("notificationList", []),
  ev("statusPageList", {}),
  ev("proxyList", []),
  ev("dockerHostList", []),
  ev("remoteBrowserList", []),
  ev("monitorList", monitorList),
  ev("heartbeatLists", beats),
  ev("stats", stats),
  "430" + JSON.stringify([{ ok: true, count: imp.length }]),
  "431" + JSON.stringify([{ ok: true, data: imp }]),
  "1",
];
fs.writeFileSync("__spring_canvas__/poll.json", JSON.stringify(pk.join(RS)));
fs.writeFileSync("__spring_canvas__/ack.json", JSON.stringify({ count: imp.length, data: imp }));
console.log(pk.join(RS).length);
