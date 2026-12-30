import { Loader2, Rocket } from "lucide-react";
import type { JenkinsBuild, JenkinsStage } from "../types/qa";
import { StatusBadge } from "./StatusBadge";

interface JenkinsViewProps {
  builds: JenkinsBuild[];
  stages: JenkinsStage[];
  isRunning: boolean;
  onTriggerBuild: () => void;
}

export function JenkinsView({
  builds,
  stages,
  isRunning,
  onTriggerBuild,
}: JenkinsViewProps) {
  const latest = builds[0];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Jenkins CI/CD Pipeline
            </h1>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              qa-checkout-regression · Build #{latest.number} · Agent {latest.agent}
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <StatusBadge status={latest.status} />
            <button
              type="button"
              disabled={isRunning}
              onClick={onTriggerBuild}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-70 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isRunning ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Rocket className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isRunning ? "Running Build..." : "Trigger Jenkins Build"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          {stages.map((stage) => (
            <div
              key={stage.id}
              className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs"
            >
              <span className="font-label text-label-md text-light-on-surface">
                {stage.label}
              </span>
              <span
                className={`font-mono text-mono-sm tabular-nums ${
                  stage.status === "passed"
                    ? "text-success"
                    : stage.status === "failed"
                    ? "text-light-error"
                    : stage.status === "running"
                    ? "text-warning"
                    : "text-light-on-surface-variant"
                }`}
              >
                {stage.summary}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Build History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Build</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Branch</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Triggered By</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Timestamp</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Agent</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">API / UI</th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {builds.map((b) => (
                <tr key={b.number} className="hover:bg-light-surface-container-low transition-colors">
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
                    #{b.number}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                    {b.branch}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-body text-body-md text-light-on-surface">
                    {b.triggeredBy}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                    {b.timestamp}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                    {b.agent}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                    {b.apiPassed}/{b.apiTotal} · {b.uiPassed}/{b.uiTotal}
                  </td>
                  <td className="py-gutter-sm px-gutter-md whitespace-nowrap">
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
