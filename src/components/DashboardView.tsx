import { ArrowUpRight } from "lucide-react";
import type { JenkinsBuild, TestCase } from "../types/qa";
import { StatusBadge } from "./StatusBadge";

interface DashboardViewProps {
  testCases: TestCase[];
  builds: JenkinsBuild[];
  onInspectCase: (id: string) => void;
}

export function DashboardView({ testCases, builds, onInspectCase }: DashboardViewProps) {
  const total = testCases.length;
  const passed = testCases.filter((t) => t.status === "Passed").length;
  const failed = testCases.filter((t) => t.status === "Failed").length;
  const drafts = testCases.filter((t) => t.status === "AI Draft").length;
  const automated = testCases.filter((t) => t.hasRestAssured || t.hasPlaywright).length;

  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
  const coverageRate = total > 0 ? Math.round((automated / total) * 100) : 0;

  const raDurations = testCases.map((t) => t.raDurationMs).filter((d): d is number => typeof d === "number");
  const meanApiMs =
    raDurations.length > 0
      ? Math.round(raDurations.reduce((sum, val) => sum + val, 0) / raDurations.length)
      : 0;

  const modulesMap = new Map<string, { total: number; passed: number; failed: number }>();
  for (const tc of testCases) {
    const current = modulesMap.get(tc.module) ?? { total: 0, passed: 0, failed: 0 };
    current.total += 1;
    if (tc.status === "Passed") current.passed += 1;
    if (tc.status === "Failed") current.failed += 1;
    modulesMap.set(tc.module, current);
  }
  const moduleStats = Array.from(modulesMap.entries());
  const attentionCases = testCases.filter((t) => t.status === "Failed" || t.status === "AI Draft");

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">Pass Rate</span>
          <span className="font-headline text-display-lg text-light-primary tabular-nums">{passRate}%</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {passed} of {total} cases passing
          </span>
        </div>

        <div className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">Automated Coverage</span>
          <span className="font-headline text-display-lg text-light-on-surface tabular-nums">{coverageRate}%</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {automated} linked specs
          </span>
        </div>

        <div className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">Mean API Latency</span>
          <span className="font-headline text-display-lg text-light-on-surface tabular-nums">{meanApiMs}ms</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Rest Assured average
          </span>
        </div>

        <div className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">Needs Attention</span>
          <span className="font-headline text-display-lg text-light-error tabular-nums">{failed}</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {drafts} drafts awaiting review
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
        <section className="lg:col-span-6 p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Module Coverage &amp; Health
          </h2>
          <div className="flex flex-col gap-gutter-md">
            {moduleStats.map(([modName, stats]) => {
              const pct = Math.round((stats.passed / stats.total) * 100);
              return (
                <div key={modName} className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface">{modName}</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {stats.passed}/{stats.total} passed ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-light-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        stats.failed > 0 ? "bg-warning" : "bg-light-primary-container"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col overflow-hidden">
          <div className="p-gutter-md border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Open Failures &amp; Drafts
            </h2>
          </div>
          {attentionCases.length === 0 ? (
            <div className="p-gutter-lg text-center text-body-md text-light-on-surface-variant">
              All generated test cases are currently passing.
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {attentionCases.map((tc) => (
                <div
                  key={tc.id}
                  className="p-gutter-md flex items-start justify-between gap-gutter-md"
                >
                  <div className="min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {tc.id}
                      </span>
                      <StatusBadge status={tc.status} />
                    </div>
                    <p className="font-body text-body-md text-light-on-surface">{tc.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectCase(tc.id)}
                    className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-sm border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-light-surface-container-low shrink-0 cursor-pointer"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Recent Pipeline Stability
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Build</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Branch</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Rest Assured</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Playwright TS</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Duration</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {builds.map((b) => (
                <tr key={b.number}>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary tabular-nums">
                    #{b.number}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface">
                    {b.branch}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {b.apiPassed}/{b.apiTotal}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {b.uiPassed}/{b.uiTotal}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {b.duration}
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
