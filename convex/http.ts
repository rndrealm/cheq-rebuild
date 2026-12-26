import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./auth";
import { ask, askPreflight } from "./ask";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth, { cors: true });

http.route({ path: "/ask", method: "POST", handler: ask });
http.route({ path: "/ask", method: "OPTIONS", handler: askPreflight });

export default http;
