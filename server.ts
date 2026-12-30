import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "1mb" }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

app.post("/api/generate-tests", async (req, res) => {
  const { targetUrl, environment, startId } = req.body ?? {};

  if (typeof targetUrl !== "string" || !isValidHttpUrl(targetUrl.trim())) {
    res.status(400).json({ error: "Please enter a valid http:// or https:// target URL." });
    return;
  }

  const safeEnv = typeof environment === "string" && environment.trim() ? environment.trim().slice(0, 60) : "Staging (QA-02)";
  const numericStart = Number.isInteger(startId) && startId >= 100 && startId < 9999 ? startId : 107;

  if (!ai) {
    res.status(503).json({
      error: "Test generation service is not configured yet. Please verify GEMINI_API_KEY is available in Secrets.",
    });
    return;
  }

  const startedAt = Date.now();

  try {
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are a senior QA automation engineer. Generate concise, realistic end-to-end test cases for the provided target URL and environment. For each test case, provide manual steps, a Java Rest Assured API test snippet, and a TypeScript Playwright UI test snippet. Keep titles sharp and specific (under 85 characters). Use modules like Auth, Checkout, Payment, Cart, Catalog, Account, or Search that match the target URL path.",
      input: `Target URL: ${targetUrl.trim()}\nEnvironment: ${safeEnv}\nGenerate 3 new, high-value QA test cases starting with IDs TC-${numericStart}, TC-${numericStart + 1}, TC-${numericStart + 2}. Also estimate how many API endpoints would be discovered for this flow (integer between 6 and 28).`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            discoveredEndpoints: {
              type: "integer",
              description: "Estimated number of API endpoints discovered for the target flow.",
            },
            testCases: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  module: { type: "string" },
                  subModule: { type: "string" },
                  title: { type: "string" },
                  steps: {
                    type: "array",
                    items: { type: "string" },
                  },
                  hasRestAssured: { type: "boolean" },
                  hasPlaywright: { type: "boolean" },
                  raFile: { type: "string" },
                  raCode: { type: "string" },
                  pwFile: { type: "string" },
                  pwCode: { type: "string" },
                },
                required: [
                  "id",
                  "module",
                  "subModule",
                  "title",
                  "steps",
                  "hasRestAssured",
                  "hasPlaywright",
                  "raFile",
                  "raCode",
                  "pwFile",
                  "pwCode",
                ],
              },
            },
          },
          required: ["discoveredEndpoints", "testCases"],
        },
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Model returned an empty response.");
    }

    const parsed = JSON.parse(rawText) as {
      discoveredEndpoints?: number;
      testCases?: Array<{
        id: string;
        module: string;
        subModule: string;
        title: string;
        steps: string[];
        hasRestAssured: boolean;
        hasPlaywright: boolean;
        raFile: string;
        raCode: string;
        pwFile: string;
        pwCode: string;
      }>;
    };

    const elapsedSeconds = Number(((Date.now() - startedAt) / 1000).toFixed(1));

    res.json({
      discoveredEndpoints: Math.max(1, Math.min(99, Number(parsed.discoveredEndpoints) || 12)),
      elapsedSeconds,
      testCases: (parsed.testCases ?? []).slice(0, 5).map((tc, index) => ({
        id: `TC-${numericStart + index}`,
        module: tc.module?.trim() || "Checkout",
        subModule: tc.subModule?.trim() || "Flow",
        title: tc.title?.trim() || "Verify end-to-end user flow",
        status: "AI Draft" as const,
        steps: Array.isArray(tc.steps) && tc.steps.length > 0 ? tc.steps.slice(0, 5) : ["Open target URL and execute primary user action.", "Assert expected HTTP status and UI state."],
        hasRestAssured: Boolean(tc.hasRestAssured),
        hasPlaywright: Boolean(tc.hasPlaywright),
        raFile: tc.raFile?.trim() || `GeneratedApiTest${numericStart + index}.java`,
        raCode: tc.raCode?.trim() || "@Test\npublic void verifyEndpoint() {\n  given().when().get(\"/api/v2/health\").then().statusCode(200);\n}",
        pwFile: tc.pwFile?.trim() || `generated-${numericStart + index}.spec.ts`,
        pwCode: tc.pwCode?.trim() || "import { test, expect } from '@playwright/test';\n\ntest('verify flow', async ({ page }) => {\n  await page.goto('/');\n  await expect(page).toHaveTitle(/.+/);\n});",
        raLastRun: "Not run yet",
        pwLastRun: "Not run yet",
        targetUrl: targetUrl.trim(),
        environment: safeEnv,
      })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate test cases.";
    console.error("Error generating test cases:", err);
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`VeriFlow QA server listening on http://localhost:${port}`);
  });
}

startServer();
