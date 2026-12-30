import type { TestCase } from "../types/qa";
import { StatusBadge } from "./StatusBadge";

interface TestCaseListProps {
  testCases: TestCase[];
  selectedId: string;
  activeFilter: string;
  availableModules: string[];
  onSelectFilter: (filter: string) => void;
  onSelectTestCase: (id: string) => void;
}

export function TestCaseList({
  testCases,
  selectedId,
  activeFilter,
  availableModules,
  onSelectFilter,
  onSelectTestCase,
}: TestCaseListProps) {
  const filters = ["All", ...availableModules];

  return (
    <section
      aria-label="Generated manual test cases"
      className="lg:col-span-7 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col overflow-hidden"
    >
      <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Generated Manual Test Cases
          </h1>
          <span
            role="status"
            className="inline-flex items-center justify-center min-w-6 h-5 px-gutter-sm rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-sm tabular-nums"
          >
            {testCases.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter test cases">
          {filters.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => onSelectFilter(filter)}
                className={`px-gutter-sm py-1 rounded-sm font-label text-label-md whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
                  isActive
                    ? "bg-light-surface-container-high text-light-on-surface"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {testCases.length === 0 ? (
        <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <p className="font-title text-title-md text-light-on-surface">
            No test cases in this module
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Select All or generate new test cases from the Target URL bar above.
          </p>
          <button
            type="button"
            onClick={() => onSelectFilter("All")}
            className="mt-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-lg cursor-pointer"
          >
            Show all cases
          </button>
        </div>
      ) : (
        <div className="divide-y divide-light-outline-variant">
          {testCases.map((tc) => {
            const isSelected = tc.id === selectedId;
            return (
              <div
                key={tc.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectTestCase(tc.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectTestCase(tc.id);
                  }
                }}
                className={`p-gutter-md cursor-pointer transition-colors duration-100 ease-out flex items-start justify-between gap-gutter-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-light-primary ${
                  isSelected
                    ? "bg-light-surface-container-low border-l-2 border-l-light-primary"
                    : "hover:bg-light-surface-container-low"
                }`}
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        isSelected ? "text-light-primary font-medium" : "text-light-on-surface-variant"
                      }`}
                    >
                      {tc.id}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {tc.module} · {tc.subModule}
                    </span>
                  </div>
                  <p className="font-body text-title-md text-light-on-surface">
                    {tc.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
                    {tc.hasRestAssured && (
                      <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface border border-light-outline-variant font-label text-label-sm">
                        Rest Assured
                      </span>
                    )}
                    {tc.hasPlaywright && (
                      <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface border border-light-outline-variant font-label text-label-sm">
                        Playwright TS
                      </span>
                    )}
                  </div>
                </div>
                <StatusBadge status={tc.status} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
