import { createServer } from "vite";
import { Server } from "socket.io";
import { monitorList, heartbeatLists, stats, info } from "./mock-data.mjs";

const port = Number(process.env.PORT || 5173);
const server = await createServer({ configFile: "vite.config.mjs", server: { port } });
await server.listen();
const io = new Server(server.httpServer, { cors: { origin: true, credentials: true }, destroyUpgrade: false });
io.on("connection", (socket) => {
    socket.emit("info", info);
    socket.emit("session", "admin");
    socket.emit("monitorList", structuredClone(monitorList));
    socket.emit("monitorTypeList", {});
    socket.emit("maintenanceList", {});
    socket.emit("notificationList", []);
    socket.emit("statusPageList", []);
    socket.emit("proxyList", []);
    socket.emit("dockerHostList", []);
    socket.emit("remoteBrowserList", []);
    socket.on("dashboardRendered", () => {
        socket.emit("heartbeatLists", heartbeatLists);
        socket.emit("stats", stats);
    });
    socket.onAny((ev, ...args) => {
        const cb = args[args.length - 1];
        if (typeof cb !== "function") return;
        if (ev === "getMonitorBeats") cb({ ok: true, data: heartbeatLists[args[0]] || [] });
        else if (ev === "getMonitor") cb({ ok: true, monitor: monitorList[args[0]] });
        else cb({ ok: true });
    });
});
server.printUrls();
