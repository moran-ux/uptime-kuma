import { createServer } from "vite";

process.env.NODE_ENV = "development";
const port = Number(process.env.PORT || 3000);

const wsOnly = {
    name: "spring-preview-ws-only",
    enforce: "pre",
    transform(code, id) {
        if (id.split("?")[0].endsWith("/src/mixins/socket.js")) {
            return code.replace("socket = io(url, {", "socket = io(undefined, {\n transports: [\"websocket\"],");
        }
        return null;
    },
};

const server = await createServer({
    configFile: "vite.config.mjs",
    plugins: [wsOnly],
    server: { port, host: "127.0.0.1", strictPort: true },
});
await server.listen();
server.printUrls();
