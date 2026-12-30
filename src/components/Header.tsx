import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Download, FileCode2, FileJson, FileText, Menu, X } from "lucide-react";
import type { ActiveView } from "../types/qa";

interface HeaderProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  jenkinsBuildNumber: number;
  jenkinsStateLabel: string;
  isJenkinsRunning: boolean;
  onExportJson: () => void;
  onExportMarkdown: () => void;
  onExportJUnit: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: "pipeline", label: "Pipeline" },
  { id: "test-cases", label: "Test Cases" },
  { id: "runner", label: "Automation Runner" },
  { id: "dashboard", label: "QA Dashboard" },
  { id: "jenkins", label: "Jenkins CI/CD" },
];

export function Header({
  activeView,
  onSelectView,
  jenkinsBuildNumber,
  jenkinsStateLabel,
  isJenkinsRunning,
  onExportJson,
  onExportMarkdown,
  onExportJUnit,
}: HeaderProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setExportOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1440px] mx-auto px-page-margin h-14 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-xl min-w-0">
          <button
            type="button"
            onClick={() => onSelectView("pipeline")}
            className="flex items-center gap-gutter-sm text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <BadgeCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-light-on-surface">
              VeriFlow QA
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-100 ease-out cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${
                    isActive
                      ? "bg-light-surface-container-low text-light-primary"
                      : "text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onSelectView("jenkins")}
            className="hidden sm:inline-flex items-center gap-gutter-sm px-gutter-sm py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              role="status"
              aria-label={isJenkinsRunning ? "Jenkins build running" : "Jenkins agent online"}
              className={`inline-block w-2 h-2 rounded-full ${
                isJenkinsRunning ? "bg-warning animate-pulse" : "bg-success"
              }`}
            />
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              Jenkins #{jenkinsBuildNumber} · {jenkinsStateLabel}
            </span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setExportOpen((prev) => !prev)}
              aria-expanded={exportOpen}
              aria-haspopup="menu"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Export Suite</span>
            </button>

            {exportOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-gutter-xs w-56 rounded bg-light-surface-container-lowest border border-light-outline-variant shadow-sm py-1 z-40"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onExportJson();
                    setExportOpen(false);
                  }}
                  className="w-full px-gutter-md py-gutter-sm text-left flex items-center gap-gutter-sm text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <FileJson className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span>JSON Suite Bundle</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onExportMarkdown();
                    setExportOpen(false);
                  }}
                  className="w-full px-gutter-md py-gutter-sm text-left flex items-center gap-gutter-sm text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span>Markdown Test Plan</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onExportJUnit();
                    setExportOpen(false);
                  }}
                  className="w-full px-gutter-md py-gutter-sm text-left flex items-center gap-gutter-sm text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <FileCode2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span>JUnit XML Report</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-page-margin py-gutter-sm flex flex-col gap-gutter-xs"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-gutter-md py-gutter-sm rounded-sm font-label text-label-lg cursor-pointer ${
                  isActive
                    ? "bg-light-surface-container-low text-light-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
