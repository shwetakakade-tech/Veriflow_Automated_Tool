import { useState } from "react";
import { ArrowUpRight, Plus, Search, Trash2, X } from "lucide-react";
import type { TestCase, TestStatus } from "../types/qa";
import { StatusBadge } from "./StatusBadge";

interface TestCasesViewProps {
  testCases: TestCase[];
  availableModules: string[];
  onInspectCase: (id: string) => void;
  onUpdateStatus: (id: string, status: TestStatus) => void;
  onDeleteCase: (id: string) => void;
  onAddCase: (newCase: Omit<TestCase, "id">) => void;
}

export function TestCasesView({
  testCases,
  availableModules,
  onInspectCase,
  onUpdateStatus,
  onDeleteCase,
  onAddCase,
}: TestCasesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [module, setModule] = useState(availableModules[0] ?? "Checkout");
  const [subModule, setSubModule] = useState("Regression");
  const [stepsText, setStepsText] = useState("");
  const [linkRa, setLinkRa] = useState(true);
  const [linkPw, setLinkPw] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = testCases.filter((tc) => {
    const matchesSearch =
      !searchQuery.trim() ||
      tc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.module.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModule = moduleFilter === "All" || tc.module === moduleFilter;
    const matchesStatus = statusFilter === "All" || tc.status === statusFilter;
    return matchesSearch && matchesModule && matchesStatus;
  });

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter a concise test case title.");
      return;
    }
    const steps = stepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const safeModule = module.trim() || "Checkout";
    const classPrefix = safeModule.replace(/[^a-zA-Z0-9]/g, "") || "Suite";

    onAddCase({
      module: safeModule,
      subModule: subModule.trim() || "Flow",
      title: title.trim(),
      status: "AI Draft",
      steps: steps.length > 0 ? steps : ["Navigate to target screen.", "Assert expected UI and API response."],
      hasRestAssured: linkRa,
      hasPlaywright: linkPw,
      raFile: `${classPrefix}ManualApiTest.java`,
      raCode: `@Test\npublic void verify${classPrefix}Scenario() {\n  given()\n    .spec(authRequestSpec)\n  .when()\n    .get("/api/v2/${safeModule.toLowerCase()}")\n  .then()\n    .statusCode(200);\n}`,
      pwFile: `${safeModule.toLowerCase()}-manual.spec.ts`,
      pwCode: `import { test, expect } from '@playwright/test';\n\ntest('${title.trim().replace(/'/g, "\\'")}', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.locator('main')).toBeVisible();\n});`,
      raLastRun: "Not run yet",
      pwLastRun: "Not run yet",
    });

    setTitle("");
    setStepsText("");
    setFormError(null);
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Test Case Repository
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Manage manual specifications, update execution status, and open linked automation code.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Test Case</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm">
          <div className="md:col-span-6 relative flex items-center">
            <Search className="w-4 h-4 absolute left-3 text-light-on-surface-variant pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, title, or module..."
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="md:col-span-3 px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
          >
            <option value="All">All modules</option>
            {availableModules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="md:col-span-3 px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
          >
            <option value="All">All statuses</option>
            <option value="Passed">Passed</option>
            <option value="AI Draft">AI Draft</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </section>

      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  ID
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant">
                  Scenario
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  Module
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  Automation
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  Status
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-gutter-xl text-center text-body-md text-light-on-surface-variant">
                    No matching test cases found. Adjust your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((tc) => (
                  <tr key={tc.id} className="hover:bg-light-surface-container-low transition-colors">
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
                      {tc.id}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md text-light-on-surface max-w-md">
                      {tc.title}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                      {tc.module} · {tc.subModule}
                    </td>
                    <td className="py-gutter-sm px-gutter-md whitespace-nowrap">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {[tc.hasRestAssured && "RA", tc.hasPlaywright && "PW"].filter(Boolean).join(" / ") || "Manual"}
                      </span>
                    </td>
                    <td className="py-gutter-sm px-gutter-md whitespace-nowrap">
                      <div className="flex items-center gap-gutter-sm">
                        <StatusBadge status={tc.status} />
                        <select
                          aria-label={`Change status for ${tc.id}`}
                          value={tc.status}
                          onChange={(e) => onUpdateStatus(tc.id, e.target.value as TestStatus)}
                          className="text-body-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-sm px-1.5 py-0.5 text-light-on-surface focus:outline-none focus:border-light-primary"
                        >
                          <option value="Passed">Passed</option>
                          <option value="AI Draft">AI Draft</option>
                          <option value="Failed">Failed</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onInspectCase(tc.id)}
                          className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-sm border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${tc.id}`}
                          onClick={() => onDeleteCase(tc.id)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-tc-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-gutter-md"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="new-tc-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Add Manual Test Case
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <p className="px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container text-body-sm">
                {formError}
              </p>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Validate shipping address autocomplete on checkout"
                className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Module</span>
                <input
                  type="text"
                  value={module}
                  onChange={(e) => setModule(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Area</span>
                <input
                  type="text"
                  value={subModule}
                  onChange={(e) => setSubModule(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Manual steps (one per line)
              </span>
              <textarea
                rows={4}
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                placeholder={"Open /checkout page.\nEnter partial street address.\nSelect suggested entry and verify postal code autofills."}
                className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-gutter-lg">
              <label className="inline-flex items-center gap-gutter-xs font-body text-body-md text-light-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={linkRa}
                  onChange={(e) => setLinkRa(e.target.checked)}
                  className="rounded-sm accent-light-primary"
                />
                <span>Rest Assured spec</span>
              </label>
              <label className="inline-flex items-center gap-gutter-xs font-body text-body-md text-light-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={linkPw}
                  onChange={(e) => setLinkPw(e.target.checked)}
                  className="rounded-sm accent-light-primary"
                />
                <span>Playwright TS spec</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
              >
                Create Test Case
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
