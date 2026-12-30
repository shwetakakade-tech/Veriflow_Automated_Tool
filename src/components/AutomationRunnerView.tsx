import { Loader2, Play, RotateCcw } from "lucide-react";
import type { RunnerLogEntry, TestCase } from "../types/qa";

interface AutomationRunnerViewProps {
  testCases: TestCase[];
  logs: RunnerLogEntry[];
  isRunningSuite: boolean;
  runningLabel: string | null;
  onRunSuite: (target: "all" | "ra" | "pw") => void;
  onClearLogs: () => void;
}

export function AutomationRunnerView({
  testCases,
  logs,
  isRunningSuite,
  runningLabel,
  onRunSuite,
  onClearLogs,
}: AutomationRunnerViewProps) {
  const raCount = testCases.filter((t) => t.hasRestAssured).length;
  const pwCount = testCases.filter((t) => t.hasPlaywright).length;
  const passLogs = logs.filter((l) => l.level === "pass").length;
  const failLogs = logs.filter((l) => l.level === "fail").length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Automation Suite Runner
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Execute Rest Assured API tests and Playwright TypeScript browser specs sequentially.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              disabled={isRunningSuite}
              onClick={() => onRunSuite("ra")}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Run API Suite ({raCount})</span>
            </button>
            <button
              type="button"
              disabled={isRunningSuite}
              onClick={() => onRunSuite("pw")}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Run UI Suite ({pwCount})</span>
            </button>
            <button
              type="button"
              disabled={isRunningSuite}
              onClick={() => onRunSuite("all")}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {isRunningSuite ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isRunningSuite ? runningLabel ?? "Running..." : "Run Full Regression"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant">
            <p className="font-label text-label-sm text-light-on-surface-variant">Rest Assured Specs</p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">{raCount}</p>
          </div>
          <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant">
            <p className="font-label text-label-sm text-light-on-surface-variant">Playwright TS Specs</p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">{pwCount}</p>
          </div>
          <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant">
            <p className="font-label text-label-sm text-light-on-surface-variant">Recorded Passes</p>
            <p className="font-headline text-headline-lg text-success tabular-nums">{passLogs}</p>
          </div>
          <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant">
            <p className="font-label text-label-sm text-light-on-surface-variant">Recorded Failures</p>
            <p className="font-headline text-headline-lg text-light-error tabular-nums">{failLogs}</p>
          </div>
        </div>
      </section>

      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-on-surface">Execution Output</h2>
          <button
            type="button"
            disabled={logs.length === 0 || isRunningSuite}
            onClick={onClearLogs}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Log</span>
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="p-gutter-xl text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Trigger an API, UI, or full regression run to inspect execution output.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant font-mono text-mono-sm">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="text-light-on-surface-variant tabular-nums shrink-0">
                    {entry.timestamp}
                  </span>
                  <span
                    className={`font-medium shrink-0 ${
                      entry.level === "pass"
                        ? "text-success"
                        : entry.level === "fail"
                        ? "text-light-error"
                        : "text-info"
                    }`}
                  >
                    {entry.level === "pass" ? "PASS" : entry.level === "fail" ? "FAIL" : "INFO"}
                  </span>
                  <span className="text-light-on-surface-variant shrink-0">
                    [{entry.suite}]
                  </span>
                  <span className="text-light-primary shrink-0">{entry.testCaseId}</span>
                  <span className="text-light-on-surface truncate">{entry.message}</span>
                </div>
                <span className="text-light-on-surface-variant tabular-nums shrink-0">
                  {entry.duration}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
