#!/usr/bin/env node
/**
 * Zero-dependency stdio JSON-RPC 2.0 MCP bridge for Wwai Bio Microscope.
 * Proxies stdio MCP requests to the public stateless Streamable HTTP endpoint
 * at https://mcp.wwaibio.com/mcp (override via WWAI_MCP_URL).
 */
import readline from "node:readline";

const ENDPOINT = process.env.WWAI_MCP_URL || "https://mcp.wwaibio.com/mcp";

function writeResponse(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

function parseSseOrJson(text, contentType) {
  const ct = (contentType || "").toLowerCase();
  if (ct.includes("text/event-stream") || text.trimStart().startsWith("event:") || text.trimStart().startsWith("data:")) {
    const messages = [];
    for (const line of text.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        const data = line.slice(5).trim();
        if (data && data !== "[DONE]") {
          try {
            messages.push(JSON.parse(data));
          } catch {
            // Skip non-JSON SSE keepalives
          }
        }
      }
    }
    return messages.length ? messages[messages.length - 1] : null;
  }
  return JSON.parse(text);
}

async function handleMessage(rawLine) {
  const line = rawLine.trim();
  if (!line) return;

  let msg;
  try {
    msg = JSON.parse(line);
  } catch (err) {
    process.stderr.write(`[wwai-bio-mcp] Invalid JSON input: ${err.message}\n`);
    writeResponse({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error" },
    });
    return;
  }

  // Ignore JSON-RPC notifications (messages without an "id" property)
  const hasId = Object.prototype.hasOwnProperty.call(msg, "id") && msg.id !== undefined;
  if (!hasId) {
    return;
  }

  if (msg.method === "ping") {
    writeResponse({ jsonrpc: "2.0", id: msg.id, result: {} });
    return;
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": "wwai-bio-mcp-stdio/1.1.0",
      },
      body: JSON.stringify(msg),
    });

    const bodyText = await res.text();
    if (!res.ok) {
      process.stderr.write(`[wwai-bio-mcp] Upstream HTTP ${res.status}: ${bodyText.slice(0, 300)}\n`);
      writeResponse({
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32000, message: `Upstream HTTP ${res.status}` },
      });
      return;
    }

    if (!bodyText.trim()) {
      writeResponse({ jsonrpc: "2.0", id: msg.id, result: {} });
      return;
    }

    const parsed = parseSseOrJson(bodyText, res.headers.get("content-type"));
    if (!parsed || typeof parsed !== "object") {
      writeResponse({
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32603, message: "Empty or unparseable upstream response" },
      });
      return;
    }
    parsed.id = msg.id;
    if (!parsed.jsonrpc) parsed.jsonrpc = "2.0";
    writeResponse(parsed);
  } catch (err) {
    process.stderr.write(`[wwai-bio-mcp] Bridge error: ${err.message}\n`);
    writeResponse({
      jsonrpc: "2.0",
      id: msg.id,
      error: { code: -32001, message: err.message || "Network error" },
    });
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

// Process sequentially to preserve response ordering cleanly
let queue = Promise.resolve();
rl.on("line", (line) => {
  queue = queue.then(() => handleMessage(line));
});
rl.on("close", () => {
  queue.finally(() => process.exit(0));
});
