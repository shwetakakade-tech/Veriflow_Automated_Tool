export type TestStatus = "Passed" | "AI Draft" | "Failed";

export type ActiveView =
  | "pipeline"
  | "test-cases"
  | "runner"
  | "dashboard"
  | "jenkins";

export type InspectorTab = "rest-assured" | "playwright" | "jenkins";

export interface TestCase {
  id: string;
  module: string;
  subModule: string;
  title: string;
  status: TestStatus;
  steps: string[];
  hasRestAssured: boolean;
  hasPlaywright: boolean;
  raFile: string;
  raCode: string;
  pwFile: string;
  pwCode: string;
  raLastRun: string;
  pwLastRun: string;
  raDurationMs?: number;
  pwDurationMs?: number;
  targetUrl?: string;
  environment?: string;
}

export interface JenkinsStage {
  id: string;
  label: string;
  summary: string;
  status: "passed" | "failed" | "running" | "queued";
}

export interface JenkinsBuild {
  number: number;
  branch: string;
  timestamp: string;
  status: "Passed" | "Failed" | "Running" | "Ready" | "Queued";
  duration: string;
  agent: string;
  apiPassed: number;
  apiTotal: number;
  uiPassed: number;
  uiTotal: number;
  triggeredBy: string;
}

export interface RunnerLogEntry {
  id: string;
  timestamp: string;
  suite: "Rest Assured" | "Playwright TS" | "Jenkins";
  testCaseId: string;
  level: "pass" | "fail" | "info";
  message: string;
  duration: string;
}

export interface DiscoveryMeta {
  endpoints: number;
  elapsedSeconds: number;
  lastGeneratedAt: string;
}
