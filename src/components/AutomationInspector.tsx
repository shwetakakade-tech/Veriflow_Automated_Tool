import { useState } from "react";
import { Check, Copy, Loader2, Play, Rocket } from "lucide-react";
import type { InspectorTab, JenkinsBuild, JenkinsStage, TestCase } from "../types/qa";
import { StatusBadge } from "./StatusBadge";

interface AutomationInspectorProps {
  testCase: TestCase | null;
  activeTab: InspectorTab;
  onSelectTab: (tab: InspectorTab) => void;
  onRunRestAssured: (testCaseId: string) => void;
  onRunPlaywright: (testCaseId: string) => void;
  runningSpec: { id: string; type: "ra" | "pw" } | null;
  latestBuild: JenkinsBuild;
  jenkinsStages: JenkinsStage[];
  isJenkinsRunning: boolean;
  onTriggerJenkinsBuild: () => void;
}

export function AutomationInspector({
  testCase,
  activeTab,
  onSelectTab,
  onRunRestAssured,
  onRunPlaywright,
  runningSpec,
  latestBuild,
  jenkinsStages,
  isJenkinsRunning,
  onTriggerJenkinsBuild,
}: AutomationInspectorProps) {
  const [copiedTarget, setCopiedTarget] = useState<"ra" | "pw" | null>(null);

  const handleCopy = async (code: string, target: "ra" | "pw") => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((current) => (current === target ? null : current));
      }, 1800);
    } catch {
      // Clipboard blocked in restricted iframe context — ignore quietly
    }
  };

  if (!testCase) {
    return (
      <aside
        aria-label="Automation script and Jenkins inspector"
        className="lg:col-span-5 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg text-center"
      >
        <p className="font-title text-title-md text-light-on-surface">
          Select a test case to inspect automation specs
        </p>
      </aside>
    );
  }

  const isRunningRa = runningSpec?.id === testCase.id && runningSpec.type === "ra";
  const isRunningPw = runningSpec?.id === testCase.id && runningSpec.type === "pw";

  return (
    <aside
      aria-label="Automation script and Jenkins inspector"
      className="lg:col-span-5 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col lg:sticky lg:top-[76px]"
    >
      {/* Selected Test Case Header */}
      <div className="p-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {testCase.id} · {testCase.module}
          </span>
          <StatusBadge status={testCase.status} />
        </div>
        <h2 className="font-headline text-title-lg text-light-on-surface text-balance">
          {testCase.title}
        </h2>

        {/* Manual Steps Summary */}
        <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Manual Test Steps
          </span>
          <ol className="list-decimal list-inside font-body text-body-sm text-light-on-surface flex flex-col gap-gutter-xs">
            {testCase.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Inspector Tabs */}
      <div className="flex flex-col">
        <div
          role="tablist"
          aria-label="Automation inspector tabs"
          className="px-gutter-md flex items-center gap-gutter-sm border-b border-light-outline-variant overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            id="tab-rest-assured"
            aria-selected={activeTab === "rest-assured"}
            aria-controls="panel-rest-assured"
            onClick={() => onSelectTab("rest-assured")}
            className={`px-gutter-sm py-gutter-sm border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
              activeTab === "rest-assured"
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            Rest Assured
          </button>
          <button
            type="button"
            role="tab"
            id="tab-playwright"
            aria-selected={activeTab === "playwright"}
            aria-controls="panel-playwright"
            onClick={() => onSelectTab("playwright")}
            className={`px-gutter-sm py-gutter-sm border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
              activeTab === "playwright"
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            Playwright TS
          </button>
          <button
            type="button"
            role="tab"
            id="tab-jenkins"
            aria-selected={activeTab === "jenkins"}
            aria-controls="panel-jenkins"
            onClick={() => onSelectTab("jenkins")}
            className={`px-gutter-sm py-gutter-sm border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
              activeTab === "jenkins"
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            Jenkins CI/CD
          </button>
        </div>

        {/* Panel 1: Rest Assured */}
        {activeTab === "rest-assured" && (
          <div
            role="tabpanel"
            id="panel-rest-assured"
            aria-labelledby="tab-rest-assured"
            className="p-gutter-md flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                {testCase.raFile}
              </span>
              <button
                type="button"
                aria-label="Copy Rest Assured snippet"
                onClick={() => handleCopy(testCase.raCode, "ra")}
                className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-100 ease-out shrink-0 cursor-pointer"
              >
                {copiedTarget === "ra" ? (
                  <Check className="w-4 h-4 text-success" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <pre className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface overflow-x-auto leading-relaxed">
              <code>{testCase.raCode}</code>
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {testCase.raLastRun}
              </span>
              <button
                type="button"
                disabled={isRunningRa}
                onClick={() => onRunRestAssured(testCase.id)}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-70 transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRunningRa ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isRunningRa ? "Running..." : "Run Rest Assured"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Panel 2: Playwright TS */}
        {activeTab === "playwright" && (
          <div
            role="tabpanel"
            id="panel-playwright"
            aria-labelledby="tab-playwright"
            className="p-gutter-md flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                {testCase.pwFile}
              </span>
              <button
                type="button"
                aria-label="Copy Playwright TypeScript snippet"
                onClick={() => handleCopy(testCase.pwCode, "pw")}
                className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-100 ease-out shrink-0 cursor-pointer"
              >
                {copiedTarget === "pw" ? (
                  <Check className="w-4 h-4 text-success" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <pre className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface overflow-x-auto leading-relaxed">
              <code>{testCase.pwCode}</code>
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {testCase.pwLastRun}
              </span>
              <button
                type="button"
                disabled={isRunningPw}
                onClick={() => onRunPlaywright(testCase.id)}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-70 transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRunningPw ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isRunningPw ? "Running..." : "Run Playwright TS"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Panel 3: Jenkins CI/CD */}
        {activeTab === "jenkins" && (
          <div
            role="tabpanel"
            id="panel-jenkins"
            aria-labelledby="tab-jenkins"
            className="p-gutter-md flex flex-col gap-gutter-md"
          >
            <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="min-w-0">
                <p className="font-label text-label-md text-light-on-surface truncate">
                  Pipeline: qa-checkout-regression
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                  Build #{latestBuild.number} · {latestBuild.branch} · {latestBuild.timestamp}
                </p>
              </div>
              <StatusBadge status={latestBuild.status} />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              {jenkinsStages.map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-light-outline-variant"
                >
                  <span className="font-body text-body-md text-light-on-surface truncate">
                    {stage.label}
                  </span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0 ${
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

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                Agent: {latestBuild.agent}
              </span>
              <button
                type="button"
                disabled={isJenkinsRunning}
                onClick={onTriggerJenkinsBuild}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-70 transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isJenkinsRunning ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Rocket className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isJenkinsRunning ? "Building..." : "Trigger Jenkins Build"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
