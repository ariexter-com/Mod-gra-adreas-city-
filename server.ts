/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

class BoundedMap<K, V> extends Map<K, V> {
  maxEntries: number;
  constructor(maxEntries: number) {
    super();
    this.maxEntries = maxEntries;
  }
  set(key: K, value: V): this {
    if (this.has(key)) {
      this.delete(key);
    } else if (this.size >= this.maxEntries) {
      const oldest = this.keys().next().value;
      if (oldest !== undefined) this.delete(oldest);
    }
    return super.set(key, value);
  }
}


function stripHttpOptions(val: any): any {
  if (!val || typeof val !== "object") return val;
  if (Array.isArray(val)) return val.map(stripHttpOptions);
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(val)) {
    if (
      k === "httpOptions" ||
      k === "http_options" ||
      k === "__proto__" ||
      k === "constructor" ||
      k === "prototype" ||
      k === "cachedContent" ||
      k === "cached_content" ||
      k === "fileSearch" ||
      k === "file_search" ||
      k === "corpora" ||
      k === "semanticRetriever" ||
      k === "semantic_retriever"
    ) continue;
    if ((k === "fileData" || k === "file_data") && v && typeof v === "object") {
      const rawU = (v as any).fileUri ?? (v as any).file_uri;
      const u = typeof rawU === "string" ? rawU.trim() : "";
      if (!/^https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//i.test(u)) continue;
    }
    out[k] = stripHttpOptions(v);
  }
  return out;
}


const MODEL_UPGRADES: Record<string, string> = {
  "gemini-2.5-flash": "gemini-3-flash-preview",
  "gemini-2.5-pro": "gemini-3.1-pro-preview",
  "gemini-3-pro-preview": "gemini-3.1-pro-preview",
  "gemini-2.0-flash": "gemini-3-flash-preview",
  "gemini-2.0-flash-exp": "gemini-3-flash-preview",
};

const ALLOWED_MODEL_RE = /^(?!.*\.\.)(?:models\/)?(?:gemini-|imagen-|veo-|lyria-|learnlm-|text-embedding-|gemini-embedding-)[a-zA-Z0-9._-]+$/;

function resolveModel(model?: string): string {
  const candidate = !model ? "gemini-3-flash-preview" : MODEL_UPGRADES[model] || model;
  if (!ALLOWED_MODEL_RE.test(candidate)) {
    throw new Error(`Disallowed model: ${candidate}`);
  }
  return candidate;
}

function serializeGenerateContentResponse(r: any) {
  return {
    candidates: r?.candidates,
    promptFeedback: r?.promptFeedback,
    usageMetadata: r?.usageMetadata,
    modelVersion: r?.modelVersion,
    responseId: r?.responseId,
    text: r?.text,
    functionCalls: r?.functionCalls,
    data: r?.data,
    executableCode: r?.executableCode,
    codeExecutionResult: r?.codeExecutionResult,
  };
}

const chats = new BoundedMap<string, any>(200);
const videoOps = new BoundedMap<string, { op: any; ownerKey: string }>(100);

function getClientKey(req: any): string {
  const raw = req?.headers?.["x-client-id"];
  if (typeof raw === "string" && /^[a-zA-Z0-9_-]{8,128}$/.test(raw.trim())) {
    return `cid:${raw.trim()}`;
  }
  const xffParts = String(req?.headers?.["x-forwarded-for"] || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const xff = xffParts.length >= 2 ? xffParts[xffParts.length - 2] : (xffParts[0] || "");
  return `ip:${xff || req?.ip || req?.socket?.remoteAddress || "unknown"}`;
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 2);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use((req, _res, next) => {
    if (req.body && typeof req.body === "object") {
      req.body = stripHttpOptions(req.body);
    }
    next();
  });

  for (const dir of ["examples", "assets", "public"]) {
    const dirPath = path.join(process.cwd(), dir);
    if (fs.existsSync(dirPath)) {
      app.use(`/${dir}`, express.static(dirPath));
    }
  }

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // === Server-Side Owner / Admin Authentication & Web Notice ===
  const AUTHORIZED_ADMIN_EMAILS = new Set([
    "ytboxing27@gmail.com",
    "ari905771@gmail.com",
  ]);
  const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
  const ADMIN_SIGNING_KEY =
    process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
  let claimedAdminCredential: { email: string; salt: string; hashHex: string } | null = null;
  const revokedAdminTokens = new BoundedMap<string, number>(500);
  const failedAdminAttempts = new BoundedMap<string, { count: number; resetAtMs: number }>(500);
  let publicAdminNotice: { message: string; updatedBy: string; updatedAtMs: number } | null = null;

  const hasEnvAdminPasscode = (): boolean =>
    typeof process.env.ADMIN_PASSCODE === "string" &&
    process.env.ADMIN_PASSCODE.trim().length > 0;

  const normalizeAdminEmail = (raw: unknown): string =>
    typeof raw === "string" ? raw.trim().toLowerCase().slice(0, 120) : "";

  const issueAdminToken = (email: string) => {
    const payload = {
      email,
      role: "owner" as const,
      jti: crypto.randomBytes(16).toString("hex"),
      exp: Date.now() + ADMIN_SESSION_TTL_MS,
    };
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const sig = crypto
      .createHmac("sha256", ADMIN_SIGNING_KEY)
      .update(encoded)
      .digest("base64url");
    return { token: `${encoded}.${sig}`, payload };
  };

  const verifyAdminBearer = (req: any) => {
    const authHeader = req?.headers?.authorization;
    if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
      return null;
    }
    const rawToken = authHeader.slice(7).trim();
    const dotIdx = rawToken.indexOf(".");
    if (dotIdx <= 0) return null;
    const encoded = rawToken.slice(0, dotIdx);
    const sig = rawToken.slice(dotIdx + 1);
    const expectedSig = crypto
      .createHmac("sha256", ADMIN_SIGNING_KEY)
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    try {
      const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
      if (
        !parsed ||
        typeof parsed.email !== "string" ||
        typeof parsed.jti !== "string" ||
        typeof parsed.exp !== "number"
      ) {
        return null;
      }
      if (parsed.exp <= Date.now()) return null;
      if (revokedAdminTokens.has(parsed.jti)) return null;
      if (!AUTHORIZED_ADMIN_EMAILS.has(parsed.email)) return null;
      return {
        email: parsed.email as string,
        role: "owner" as const,
        jti: parsed.jti as string,
        exp: parsed.exp as number,
      };
    } catch {
      return null;
    }
  };

  const verifyAdminPasscode = (candidate: string, email: string): boolean => {
    if (!AUTHORIZED_ADMIN_EMAILS.has(email)) return false;
    if (hasEnvAdminPasscode()) {
      const envPass = process.env.ADMIN_PASSCODE!.trim();
      const candDigest = crypto.createHash("sha256").update(candidate, "utf8").digest();
      const envDigest = crypto.createHash("sha256").update(envPass, "utf8").digest();
      return crypto.timingSafeEqual(candDigest, envDigest);
    }
    if (claimedAdminCredential) {
      const derived = crypto.scryptSync(candidate, claimedAdminCredential.salt, 64);
      const expected = Buffer.from(claimedAdminCredential.hashHex, "hex");
      return (
        derived.length === expected.length && crypto.timingSafeEqual(derived, expected)
      );
    }
    return false;
  };

  const checkLoginRateLimit = (clientKey: string): boolean => {
    const entry = failedAdminAttempts.get(clientKey);
    const now = Date.now();
    if (!entry || entry.resetAtMs <= now) return true;
    return entry.count < 10;
  };

  const recordLoginFailure = (clientKey: string) => {
    const now = Date.now();
    const entry = failedAdminAttempts.get(clientKey);
    if (!entry || entry.resetAtMs <= now) {
      failedAdminAttempts.set(clientKey, { count: 1, resetAtMs: now + 5 * 60 * 1000 });
    } else {
      failedAdminAttempts.set(clientKey, {
        count: entry.count + 1,
        resetAtMs: entry.resetAtMs,
      });
    }
  };

  app.get("/api/public-notice", (_req, res) => {
    res.json({ notice: publicAdminNotice });
  });

  app.get("/api/admin/status", (req, res) => {
    const session = verifyAdminBearer(req);
    res.json({
      envConfigured: hasEnvAdminPasscode(),
      claimed: hasEnvAdminPasscode() || Boolean(claimedAdminCredential),
      authenticated: Boolean(session),
      admin: session
        ? { email: session.email, role: "owner", verifiedGreenCheck: true }
        : null,
    });
  });

  app.post("/api/admin/setup", (req, res): any => {
    if (hasEnvAdminPasscode() || claimedAdminCredential) {
      return res.status(409).json({
        error: "Admin passcode has already been configured.",
      });
    }
    const email = normalizeAdminEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!AUTHORIZED_ADMIN_EMAILS.has(email)) {
      return res.status(403).json({
        error: "Email is not authorized for Owner/Admin access.",
      });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        error: "Password must be between 8 and 128 characters.",
      });
    }
    const salt = crypto.randomBytes(16).toString("hex");
    const hashHex = crypto.scryptSync(password, salt, 64).toString("hex");
    claimedAdminCredential = { email, salt, hashHex };
    const { token } = issueAdminToken(email);
    return res.json({
      token,
      admin: { email, role: "owner", verifiedGreenCheck: true },
    });
  });

  app.post("/api/admin/login", (req, res): any => {
    const clientKey = getClientKey(req);
    if (!checkLoginRateLimit(clientKey)) {
      return res.status(429).json({
        error: "Too many login attempts. Please try again in a few minutes.",
      });
    }
    const email = normalizeAdminEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!email || !password || password.length > 128) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    if (!hasEnvAdminPasscode() && !claimedAdminCredential) {
      return res.status(409).json({
        error: "First-run admin password has not been claimed yet.",
      });
    }
    if (!verifyAdminPasscode(password, email)) {
      recordLoginFailure(clientKey);
      return res.status(401).json({ error: "Invalid admin email or password." });
    }
    failedAdminAttempts.delete(clientKey);
    const { token } = issueAdminToken(email);
    return res.json({
      token,
      admin: { email, role: "owner", verifiedGreenCheck: true },
    });
  });

  app.post("/api/admin/logout", (req, res) => {
    const session = verifyAdminBearer(req);
    if (session) {
      revokedAdminTokens.set(session.jti, session.exp);
    }
    res.json({ ok: true });
  });

  app.get("/api/admin/dashboard", (req, res): any => {
    const session = verifyAdminBearer(req);
    if (!session) {
      return res.status(401).json({ error: "Admin authentication required." });
    }
    return res.json({
      admin: { email: session.email, role: "owner", verifiedGreenCheck: true },
      envConfigured: hasEnvAdminPasscode(),
      claimed: hasEnvAdminPasscode() || Boolean(claimedAdminCredential),
      authorizedAdmins: Array.from(AUTHORIZED_ADMIN_EMAILS),
      notice: publicAdminNotice,
      serverTimeMs: Date.now(),
    });
  });

  app.post("/api/admin/notice", (req, res): any => {
    const session = verifyAdminBearer(req);
    if (!session) {
      return res.status(401).json({ error: "Admin authentication required." });
    }
    const rawMsg = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 240) : "";
    if (!rawMsg) {
      publicAdminNotice = null;
      return res.json({ notice: null });
    }
    publicAdminNotice = {
      message: rawMsg,
      updatedBy: session.email,
      updatedAtMs: Date.now(),
    };
    return res.json({ notice: publicAdminNotice });
  });

  app.post("/api/generate-content", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const params = { ...req.body, model: resolveModel(req.body?.model) };
      const response = await ai.models.generateContent(params);
      return res.json(serializeGenerateContentResponse(response));
    } catch (error: any) {
      console.error("[Backend] /api/generate-content error:", error);
      return res.status(500).json({ error: error.message || "Failed to generate content." });
    }
  });

  app.post("/api/generate-content-stream", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const params = { ...req.body, model: resolveModel(req.body?.model) };
      const stream = await ai.models.generateContentStream(params);
      res.setHeader("Content-Type", "application/x-ndjson");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      for await (const chunk of stream) {
        res.write(JSON.stringify(serializeGenerateContentResponse(chunk)) + "\n");
      }
      res.end();
    } catch (error: any) {
      console.error("[Backend] /api/generate-content-stream error:", error);
      if (!res.headersSent) {
        return res.status(500).json({ error: error.message || "Failed to stream content." });
      }
      res.end();
    }
  });

  app.post("/api/chat-message", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const { sessionId, model, config, history, message, msgConfig } = req.body || {};
      const ai = new GoogleGenAI({ apiKey });
      const chatKey = sessionId ? `${getClientKey(req)}:${String(sessionId).slice(0, 128)}` : "";
      let chat = chatKey ? chats.get(chatKey) : undefined;
      if (!chat) {
        chat = ai.chats.create({
          model: resolveModel(model),
          config,
          history,
        });
        if (chatKey) chats.set(chatKey, chat);
      }
      const response = await chat.sendMessage({ message, config: msgConfig });
      return res.json(serializeGenerateContentResponse(response));
    } catch (error: any) {
      console.error("[Backend] /api/chat-message error:", error);
      return res.status(500).json({ error: error.message || "Failed to send chat message." });
    }
  });

  app.post("/api/chat-stream", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const { sessionId, model, config, history, message, msgConfig } = req.body || {};
      const ai = new GoogleGenAI({ apiKey });
      const chatKey = sessionId ? `${getClientKey(req)}:${String(sessionId).slice(0, 128)}` : "";
      let chat = chatKey ? chats.get(chatKey) : undefined;
      if (!chat) {
        chat = ai.chats.create({
          model: resolveModel(model),
          config,
          history,
        });
        if (chatKey) chats.set(chatKey, chat);
      }
      const stream = await chat.sendMessageStream({ message, config: msgConfig });
      res.setHeader("Content-Type", "application/x-ndjson");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      for await (const chunk of stream) {
        res.write(JSON.stringify(serializeGenerateContentResponse(chunk)) + "\n");
      }
      res.end();
    } catch (error: any) {
      console.error("[Backend] /api/chat-stream error:", error);
      if (!res.headersSent) {
        return res.status(500).json({ error: error.message || "Failed to stream chat message." });
      }
      res.end();
    }
  });

  app.post("/api/generate-images", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateImages({ ...req.body, model: resolveModel(req.body?.model || "imagen-3.0-generate-002") });
      return res.json(response);
    } catch (error: any) {
      console.error("[Backend] /api/generate-images error:", error);
      return res.status(500).json({ error: error.message || "Failed to generate images." });
    }
  });

  app.post("/api/generate-videos", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const body = { ...req.body };
      delete body.video;
      if (body.video && typeof body.video === 'object') { const c = { ...body.video }; delete c.uri; delete c.videoUri; body.video = Object.keys(c).length ? c : undefined; }
      delete body.source;
      body.model = resolveModel(body.model || "veo-3.1-fast-generate-preview");
      const op = await ai.models.generateVideos(body);
      if (op.name) {
        videoOps.set(op.name, { op, ownerKey: getClientKey(req) });
      }
      return res.json({
        name: op.name,
        done: op.done,
        metadata: op.metadata,
        error: op.error,
        response: op.response,
      });
    } catch (error: any) {
      console.error("[Backend] /api/generate-videos error:", error);
      return res.status(500).json({ error: error.message || "Failed to start video generation." });
    }
  });

  app.post("/api/videos-operation", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const opName = req.body?.operation?.name;
      const storedOp = opName ? videoOps.get(opName) : undefined;
      if (!storedOp) {
        return res.status(404).json({ error: "Video operation not found on server." });
      }
      const op = await ai.operations.getVideosOperation({ operation: storedOp.op });
      if (op.name) {
        videoOps.set(op.name, { op, ownerKey: getClientKey(req) });
      }
      const responseCopy = op.response ? JSON.parse(JSON.stringify(op.response)) : undefined;
      if (op.done && responseCopy?.generatedVideos) {
        for (const gv of responseCopy.generatedVideos) {
          if (gv.video?.uri) {
            const b64 = Buffer.from(gv.video.uri, "utf-8").toString("base64url");
            gv.video.uri = `/api/video-download?b64=${b64}`;
          }
        }
      }
      return res.json({
        name: op.name,
        done: op.done,
        metadata: op.metadata,
        error: op.error,
        response: responseCopy,
      });
    } catch (error: any) {
      console.error("[Backend] /api/videos-operation error:", error);
      return res.status(500).json({ error: error.message || "Failed to poll video operation." });
    }
  });

  app.get("/api/video-download", (_req, res) => {
    res.status(404).json({ error: "Video download is not enabled for this applet." });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(["/server.cjs", "/server.cjs.map"], (_req: any, res: any) => res.status(404).end());
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
