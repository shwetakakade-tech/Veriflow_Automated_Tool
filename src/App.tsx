import { useEffect, useMemo, useRef, useState } from "react";
import { AutomationInspector } from "./components/AutomationInspector";
import { AutomationRunnerView } from "./components/AutomationRunnerView";
import { DashboardView } from "./components/DashboardView";
import { Header } from "./components/Header";
import { JenkinsView } from "./components/JenkinsView";
import { TestCaseList } from "./components/TestCaseList";
import { TestCasesView } from "./components/TestCasesView";
import { UrlGeneratorBar } from "./components/UrlGeneratorBar";
import {
  DEFAULT_TARGET_URL,
  ENVIRONMENTS,
  INITIAL_DISCOVERY,
  INITIAL_JENKINS_BUILDS,
  INITIAL_JENKINS_STAGES,
  INITIAL_TEST_CASES,
} from "./data/seedData";
import type {
  ActiveView,
  DiscoveryMeta,
  InspectorTab,
  JenkinsBuild,
  JenkinsStage,
  RunnerLogEntry,
  TestCase,
  TestStatus,
} from "./types/qa";
import {
  exportSuiteAsJson,
  exportSuiteAsJUnitXml,
  exportSuiteAsMarkdown,
} from "./utils/exportSuite";

const STORAGE_KEY = "veriflow-qa-state-v1";

interface PersistedState {
  testCases: TestCase[];
  builds: JenkinsBuild[];
  discovery: DiscoveryMeta;
  targetUrl: string;
  environment: string;
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.testCases) || parsed.testCases.length === 0) return null;
    return {
      testCases: parsed.testCases,
      builds: Array.isArray(parsed.builds) && parsed.builds.length > 0 ? parsed.builds : INITIAL_JENKINS_BUILDS,
      discovery: parsed.discovery ?? INITIAL_DISCOVERY,
      targetUrl: typeof parsed.targetUrl === "string" ? parsed.targetUrl : DEFAULT_TARGET_URL,
      environment: typeof parsed.environment === "string" ? parsed.environment : ENVIRONMENTS[0],
    };
  } catch {
    return null;
  }
}

function formatUtcTime(): string {
  const now = new Date();
  return `${now.toISOString().slice(11, 19)} UTC`;
}

function getNextTestCaseNumber(cases: TestCase[]): number {
  let max = 100;
  for (const tc of cases) {
    const match = tc.id.match(/^TC-(\d+)$/);
    if (match) {
      const value = Number(match[1]);
      if (value > max) max = value;
    }
  }
  return max + 1;
}

export default function App() {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [activeView, setActiveView] = useState<ActiveView>("pipeline");
  const [targetUrl, setTargetUrl] = useState(persisted?.targetUrl ?? DEFAULT_TARGET_URL);
  const [environment, setEnvironment] = useState(persisted?.environment ?? ENVIRONMENTS[0]);
  const [discovery, setDiscovery] = useState<DiscoveryMeta>(persisted?.discovery ?? INITIAL_DISCOVERY);
  const [testCases, setTestCases] = useState<TestCase[]>(persisted?.testCases ?? INITIAL_TEST_CASES);
  const [selectedId, setSelectedId] = useState<string>(
    persisted?.testCases.find((t) => t.id === "TC-102")?.id ?? persisted?.testCases[0]?.id ?? "TC-102"
  );
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("rest-assured");

  const [builds, setBuilds] = useState<JenkinsBuild[]>(persisted?.builds ?? INITIAL_JENKINS_BUILDS);
  const [jenkinsStages, setJenkinsStages] = useState<JenkinsStage[]>(INITIAL_JENKINS_STAGES);
  const [isJenkinsRunning, setIsJenkinsRunning] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [runningSpec, setRunningSpec] = useState<{ id: string; type: "ra" | "pw" } | null>(null);
  const [runnerLogs, setRunnerLogs] = useState<RunnerLogEntry[]>([]);
  const [isRunningSuite, setIsRunningSuite] = useState(false);
  const [runningLabel, setRunningLabel] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        testCases,
        builds,
        discovery,
        targetUrl,
        environment,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [testCases, builds, discovery, targetUrl, environment]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  };

  const availableModules = useMemo(() => {
    const core = ["Checkout", "Auth", "Payment"];
    const dynamic = Array.from(new Set(testCases.map((tc) => tc.module)));
    const ordered: string[] = [];
    for (const mod of core) {
      if (dynamic.includes(mod)) ordered.push(mod);
    }
    for (const mod of dynamic) {
      if (!ordered.includes(mod)) ordered.push(mod);
    }
    return ordered;
  }, [testCases]);

  const filteredTestCases = useMemo(() => {
    if (activeFilter === "All") return testCases;
    return testCases.filter((tc) => tc.module === activeFilter);
  }, [testCases, activeFilter]);

  const selectedTestCase = useMemo(
    () => testCases.find((tc) => tc.id === selectedId) ?? testCases[0] ?? null,
    [testCases, selectedId]
  );

  const raCount = useMemo(() => testCases.filter((tc) => tc.hasRestAssured).length, [testCases]);
  const pwCount = useMemo(() => testCases.filter((tc) => tc.hasPlaywright).length, [testCases]);
  const latestBuild = builds[0];

  const handleGenerate = async () => {
    setGenerationError(null);
    const trimmed = targetUrl.trim();
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      setGenerationError("Enter a valid http:// or https:// target URL to generate test cases.");
      return;
    }

    setIsGenerating(true);
    setGenerationStage(1);
    const stageTimer1 = window.setTimeout(() => setGenerationStage(2), 450);
    const stageTimer2 = window.setTimeout(() => setGenerationStage(3), 1000);
    const stageTimer3 = window.setTimeout(() => setGenerationStage(4), 1600);

    try {
      const nextNum = getNextTestCaseNumber(testCases);
      const response = await fetch("/api/generate-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUrl: trimmed,
          environment,
          startId: nextNum,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to generate test cases.");
      }

      const generatedCases = (data.testCases ?? []) as TestCase[];
      if (generatedCases.length === 0) {
        throw new Error("No test cases were returned for that URL.");
      }

      setTestCases((prev) => [...generatedCases, ...prev]);
      setSelectedId(generatedCases[0].id);
      setActiveFilter("All");
      setDiscovery({
        endpoints: Number(data.discoveredEndpoints) || discovery.endpoints,
        elapsedSeconds: Number(data.elapsedSeconds) || 1.4,
        lastGeneratedAt: formatUtcTime(),
      });
      showToast(`Generated ${generatedCases.length} new test cases for ${new URL(trimmed).hostname}.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate test cases.";
      setGenerationError(message);
    } finally {
      window.clearTimeout(stageTimer1);
      window.clearTimeout(stageTimer2);
      window.clearTimeout(stageTimer3);
      setIsGenerating(false);
      setGenerationStage(0);
    }
  };

  const handleRunRestAssured = (testCaseId: string) => {
    setRunningSpec({ id: testCaseId, type: "ra" });
    window.setTimeout(() => {
      const ms = 98 + Math.floor(Math.random() * 68);
      setTestCases((prev) =>
        prev.map((tc) =>
          tc.id === testCaseId
            ? {
                ...tc,
                hasRestAssured: true,
                raLastRun: `Last run: 200 OK · ${ms}ms (Verified)`,
                raDurationMs: ms,
                status: tc.status === "AI Draft" ? "Passed" : tc.status,
              }
            : tc
        )
      );
      setRunnerLogs((prev) => [
        {
          id: `${Date.now()}-${testCaseId}-ra`,
          timestamp: formatUtcTime().slice(0, 8),
          suite: "Rest Assured",
          testCaseId,
          level: "pass",
          message: "HTTP assertion passed (200 OK)",
          duration: `${ms}ms`,
        },
        ...prev,
      ]);
      setRunningSpec(null);
      showToast(`${testCaseId} Rest Assured test passed in ${ms}ms.`);
    }, 550);
  };

  const handleRunPlaywright = (testCaseId: string) => {
    setRunningSpec({ id: testCaseId, type: "pw" });
    window.setTimeout(() => {
      const durationMs = 980 + Math.floor(Math.random() * 480);
      const sec = (durationMs / 1000).toFixed(2);
      setTestCases((prev) =>
        prev.map((tc) =>
          tc.id === testCaseId
            ? {
                ...tc,
                hasPlaywright: true,
                pwLastRun: `Last run: Chromium · ${sec}s (Passed)`,
                pwDurationMs: durationMs,
                status: "Passed",
              }
            : tc
        )
      );
      setRunnerLogs((prev) => [
        {
          id: `${Date.now()}-${testCaseId}-pw`,
          timestamp: formatUtcTime().slice(0, 8),
          suite: "Playwright TS",
          testCaseId,
          level: "pass",
          message: "Chromium assertions passed",
          duration: `${sec}s`,
        },
        ...prev,
      ]);
      setRunningSpec(null);
      showToast(`${testCaseId} Playwright TS spec passed in ${sec}s.`);
    }, 750);
  };

  const handleTriggerJenkinsBuild = () => {
    if (isJenkinsRunning) return;
    const nextNumber = builds[0].number + 1;
    setIsJenkinsRunning(true);

    const newBuild: JenkinsBuild = {
      number: nextNumber,
      branch: "main",
      timestamp: formatUtcTime(),
      status: "Running",
      duration: "In progress",
      agent: "linux-playwright-04",
      apiPassed: raCount,
      apiTotal: raCount,
      uiPassed: 0,
      uiTotal: pwCount,
      triggeredBy: "Manual trigger",
    };

    setBuilds((prev) => [newBuild, ...prev]);
    setJenkinsStages([
      { id: "stage-ra", label: "Stage 1 · Maven Rest Assured API Suite", summary: "Running...", status: "running" },
      { id: "stage-pw", label: "Stage 2 · Playwright TypeScript Grid", summary: "Queued", status: "queued" },
      { id: "stage-allure", label: "Stage 3 · Publish Allure & JUnit XML", summary: "Queued", status: "queued" },
    ]);

    window.setTimeout(() => {
      setJenkinsStages([
        { id: "stage-ra", label: "Stage 1 · Maven Rest Assured API Suite", summary: `${raCount}/${raCount} passed`, status: "passed" },
        { id: "stage-pw", label: "Stage 2 · Playwright TypeScript Grid", summary: "Running...", status: "running" },
        { id: "stage-allure", label: "Stage 3 · Publish Allure & JUnit XML", summary: "Queued", status: "queued" },
      ]);
    }, 900);

    window.setTimeout(() => {
      const uiPassedNow = testCases.filter((t) => t.hasPlaywright && t.status !== "Failed").length;
      const allPassed = uiPassedNow === pwCount;
      setJenkinsStages([
        { id: "stage-ra", label: "Stage 1 · Maven Rest Assured API Suite", summary: `${raCount}/${raCount} passed`, status: "passed" },
        {
          id: "stage-pw",
          label: "Stage 2 · Playwright TypeScript Grid",
          summary: `${uiPassedNow}/${pwCount} passed`,
          status: allPassed ? "passed" : "failed",
        },
        { id: "stage-allure", label: "Stage 3 · Publish Allure & JUnit XML", summary: "Published", status: "passed" },
      ]);
      setBuilds((prev) =>
        prev.map((b) =>
          b.number === nextNumber
            ? {
                ...b,
                status: allPassed ? "Passed" : "Failed",
                duration: "2m 54s",
                uiPassed: uiPassedNow,
                uiTotal: pwCount,
              }
            : b
        )
      );
      setIsJenkinsRunning(false);
      showToast(`Jenkins Build #${nextNumber} finished (${allPassed ? "Passed" : "Failed"}).`);
    }, 2000);
  };

  const handleRunSuite = (target: "all" | "ra" | "pw") => {
    if (isRunningSuite) return;
    const queue = testCases.filter((tc) => {
      if (target === "ra") return tc.hasRestAssured;
      if (target === "pw") return tc.hasPlaywright;
      return tc.hasRestAssured || tc.hasPlaywright;
    });

    if (queue.length === 0) return;

    setIsRunningSuite(true);
    setRunningLabel(`Running 1/${queue.length}...`);
    const now = formatUtcTime().slice(0, 8);

    setRunnerLogs((prev) => [
      {
        id: `${Date.now()}-start`,
        timestamp: now,
        suite: target === "ra" ? "Rest Assured" : target === "pw" ? "Playwright TS" : "Jenkins",
        testCaseId: "SUITE",
        level: "info",
        message: `Started ${target === "all" ? "full regression" : target.toUpperCase()} run (${queue.length} specs)`,
        duration: "—",
      },
      ...prev,
    ]);

    queue.forEach((tc, index) => {
      window.setTimeout(() => {
        setRunningLabel(`Running ${index + 1}/${queue.length}...`);
        const failed = tc.status === "Failed";
        const isApi = target === "ra" || (target === "all" && tc.hasRestAssured);
        const duration = isApi
          ? `${tc.raDurationMs ?? 120}ms`
          : `${((tc.pwDurationMs ?? 1180) / 1000).toFixed(2)}s`;

        setRunnerLogs((prev) => [
          {
            id: `${Date.now()}-${tc.id}-${index}`,
            timestamp: formatUtcTime().slice(0, 8),
            suite: isApi ? "Rest Assured" : "Playwright TS",
            testCaseId: tc.id,
            level: failed ? "fail" : "pass",
            message: failed ? "Assertion timeout waiting for focus trap" : tc.title,
            duration,
          },
          ...prev,
        ]);

        if (index === queue.length - 1) {
          setIsRunningSuite(false);
          setRunningLabel(null);
          showToast(`Suite run finished (${queue.length} specs executed).`);
        }
      }, (index + 1) * 320);
    });
  };

  const handleUpdateStatus = (id: string, status: TestStatus) => {
    setTestCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, status } : tc)));
  };

  const handleDeleteCase = (id: string) => {
    setTestCases((prev) => {
      const next = prev.filter((tc) => tc.id !== id);
      if (selectedId === id && next.length > 0) {
        setSelectedId(next[0].id);
      }
      return next;
    });
    showToast(`Removed ${id} from suite.`);
  };

  const handleAddCase = (newCase: Omit<TestCase, "id">) => {
    const id = `TC-${getNextTestCaseNumber(testCases)}`;
    setTestCases((prev) => [{ id, ...newCase }, ...prev]);
    setSelectedId(id);
    showToast(`Created ${id}.`);
  };

  const handleInspectCase = (id: string) => {
    setSelectedId(id);
    setActiveFilter("All");
    setActiveView("pipeline");
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        jenkinsBuildNumber={latestBuild.number}
        jenkinsStateLabel={isJenkinsRunning ? "Running" : "Idle"}
        isJenkinsRunning={isJenkinsRunning}
        onExportJson={() => {
          exportSuiteAsJson(testCases, targetUrl, environment);
          showToast("Exported JSON suite bundle.");
        }}
        onExportMarkdown={() => {
          exportSuiteAsMarkdown(testCases, targetUrl, environment);
          showToast("Exported Markdown test plan.");
        }}
        onExportJUnit={() => {
          exportSuiteAsJUnitXml(testCases);
          showToast("Exported JUnit XML report.");
        }}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        {activeView === "pipeline" && (
          <>
            <UrlGeneratorBar
              targetUrl={targetUrl}
              onTargetUrlChange={setTargetUrl}
              environment={environment}
              onEnvironmentChange={setEnvironment}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              generationStage={generationStage}
              errorMessage={generationError}
              discovery={discovery}
              totalTestCases={testCases.length}
              raCount={raCount}
              pwCount={pwCount}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
              <TestCaseList
                testCases={filteredTestCases}
                selectedId={selectedTestCase?.id ?? ""}
                activeFilter={activeFilter}
                availableModules={availableModules}
                onSelectFilter={setActiveFilter}
                onSelectTestCase={setSelectedId}
              />

              <AutomationInspector
                testCase={selectedTestCase}
                activeTab={inspectorTab}
                onSelectTab={setInspectorTab}
                onRunRestAssured={handleRunRestAssured}
                onRunPlaywright={handleRunPlaywright}
                runningSpec={runningSpec}
                latestBuild={latestBuild}
                jenkinsStages={jenkinsStages}
                isJenkinsRunning={isJenkinsRunning}
                onTriggerJenkinsBuild={handleTriggerJenkinsBuild}
              />
            </div>
          </>
        )}

        {activeView === "test-cases" && (
          <TestCasesView
            testCases={testCases}
            availableModules={availableModules}
            onInspectCase={handleInspectCase}
            onUpdateStatus={handleUpdateStatus}
            onDeleteCase={handleDeleteCase}
            onAddCase={handleAddCase}
          />
        )}

        {activeView === "runner" && (
          <AutomationRunnerView
            testCases={testCases}
            logs={runnerLogs}
            isRunningSuite={isRunningSuite}
            runningLabel={runningLabel}
            onRunSuite={handleRunSuite}
            onClearLogs={() => setRunnerLogs([])}
          />
        )}

        {activeView === "dashboard" && (
          <DashboardView
            testCases={testCases}
            builds={builds}
            onInspectCase={handleInspectCase}
          />
        )}

        {activeView === "jenkins" && (
          <JenkinsView
            builds={builds}
            stages={jenkinsStages}
            isRunning={isJenkinsRunning}
            onTriggerBuild={handleTriggerJenkinsBuild}
          />
        )}
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-gutter-lg right-gutter-lg z-50 px-gutter-md py-gutter-sm rounded-sm bg-light-inverse-surface text-light-inverse-on-surface font-body text-body-md shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
