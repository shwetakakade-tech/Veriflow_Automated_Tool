import type { TestCase } from "../types/qa";

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function exportSuiteAsJson(testCases: TestCase[], targetUrl: string, environment: string) {
  const payload = {
    suite: "VeriFlow QA Regression Suite",
    exportedAt: new Date().toISOString(),
    targetUrl,
    environment,
    count: testCases.length,
    testCases,
  };
  triggerDownload("veriflow-qa-suite.json", JSON.stringify(payload, null, 2), "application/json");
}

export function exportSuiteAsMarkdown(testCases: TestCase[], targetUrl: string, environment: string) {
  const lines: string[] = [
    "# VeriFlow QA Test Suite",
    "",
    `- **Target URL**: ${targetUrl}`,
    `- **Environment**: ${environment}`,
    `- **Total Cases**: ${testCases.length}`,
    `- **Exported**: ${new Date().toISOString()}`,
    "",
  ];

  for (const tc of testCases) {
    lines.push(`## ${tc.id}: ${tc.title}`);
    lines.push(`**Module**: ${tc.module} · ${tc.subModule} | **Status**: ${tc.status}`);
    lines.push("");
    lines.push("### Manual Steps");
    tc.steps.forEach((step, idx) => lines.push(`${idx + 1}. ${step}`));
    lines.push("");
    lines.push(`### Rest Assured (${tc.raFile})`);
    lines.push("```java");
    lines.push(tc.raCode);
    lines.push("```");
    lines.push("");
    lines.push(`### Playwright TypeScript (${tc.pwFile})`);
    lines.push("```ts");
    lines.push(tc.pwCode);
    lines.push("```");
    lines.push("");
  }

  triggerDownload("veriflow-qa-suite.md", lines.join("\n"), "text/markdown;charset=utf-8");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function exportSuiteAsJUnitXml(testCases: TestCase[]) {
  const failures = testCases.filter((t) => t.status === "Failed").length;
  const skipped = testCases.filter((t) => t.status === "AI Draft").length;
  const casesXml = testCases
    .map((tc) => {
      const timeSec = ((tc.pwDurationMs ?? tc.raDurationMs ?? 120) / 1000).toFixed(3);
      if (tc.status === "Failed") {
        return `  <testcase classname="veriflow.${escapeXml(tc.module)}" name="${escapeXml(`${tc.id} ${tc.title}`)}" time="${timeSec}">\n    <failure message="${escapeXml(tc.pwLastRun)}"/>\n  </testcase>`;
      }
      if (tc.status === "AI Draft") {
        return `  <testcase classname="veriflow.${escapeXml(tc.module)}" name="${escapeXml(`${tc.id} ${tc.title}`)}" time="${timeSec}">\n    <skipped message="Draft awaiting QA verification"/>\n  </testcase>`;
      }
      return `  <testcase classname="veriflow.${escapeXml(tc.module)}" name="${escapeXml(`${tc.id} ${tc.title}`)}" time="${timeSec}"/>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<testsuite name="VeriFlow QA Regression" tests="${testCases.length}" failures="${failures}" skipped="${skipped}">\n${casesXml}\n</testsuite>`;
  triggerDownload("junit-veriflow-results.xml", xml, "application/xml");
}
