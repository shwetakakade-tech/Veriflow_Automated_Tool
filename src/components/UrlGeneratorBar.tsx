import {
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Link2,
  Loader2,
  Sparkles,
  Webhook,
} from "lucide-react";
import { ENVIRONMENTS } from "../data/seedData";
import type { DiscoveryMeta } from "../types/qa";

interface UrlGeneratorBarProps {
  targetUrl: string;
  onTargetUrlChange: (url: string) => void;
  environment: string;
  onEnvironmentChange: (env: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generationStage: number; // 0 idle, 1 discovery, 2 manual, 3 rest assured, 4 playwright
  errorMessage: string | null;
  discovery: DiscoveryMeta;
  totalTestCases: number;
  raCount: number;
  pwCount: number;
}

export function UrlGeneratorBar({
  targetUrl,
  onTargetUrlChange,
  environment,
  onEnvironmentChange,
  onGenerate,
  isGenerating,
  generationStage,
  errorMessage,
  discovery,
  totalTestCases,
  raCount,
  pwCount,
}: UrlGeneratorBarProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onGenerate();
  };

  return (
    <section
      aria-label="Target URL and AI generation"
      className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md"
      >
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <label className="md:col-span-9 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Target URL
            </span>
            <div className="relative flex items-center">
              <Link2
                className="w-4 h-4 absolute left-3 text-light-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="target-url-input"
                type="url"
                value={targetUrl}
                onChange={(e) => onTargetUrlChange(e.target.value)}
                inputMode="url"
                placeholder="https://staging-shop.veriflow.internal/checkout"
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant font-mono text-mono-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-100 ease-out"
              />
            </div>
          </label>

          <label className="md:col-span-3 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Environment
            </span>
            <select
              value={environment}
              onChange={(e) => onEnvironmentChange(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            id="generate-btn"
            type="submit"
            disabled={isGenerating}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isGenerating ? "Generating Suite..." : "Generate Test Cases"}</span>
          </button>
        </div>
      </form>

      {errorMessage && (
        <div
          role="alert"
          className="px-gutter-md py-gutter-sm rounded-sm bg-light-error-container text-light-on-error-container font-body text-body-sm"
        >
          {errorMessage}
        </div>
      )}

      {/* 4-Stage End-to-End Pipeline Stepper */}
      <div className="pt-gutter-sm border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
        <div
          className={`p-gutter-sm rounded-sm border flex items-center justify-between gap-gutter-sm ${
            isGenerating && generationStage === 1
              ? "bg-light-surface-container-lowest border-light-primary"
              : "bg-light-surface-container-low border-light-outline-variant"
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            {isGenerating && generationStage === 1 ? (
              <Loader2 className="w-4 h-4 text-light-primary animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="font-label text-label-md text-light-on-surface truncate">
                1. URL &amp; API Discovery
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                {discovery.endpoints} endpoints · {discovery.elapsedSeconds}s
              </p>
            </div>
          </div>
        </div>

        <div
          className={`p-gutter-sm rounded-sm border flex items-center justify-between gap-gutter-sm ${
            !isGenerating || generationStage === 2
              ? "bg-light-surface-container-lowest border-light-primary"
              : "bg-light-surface-container-low border-light-outline-variant"
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            {isGenerating && generationStage === 2 ? (
              <Loader2 className="w-4 h-4 text-light-primary animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <ClipboardCheck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="font-label text-label-md text-light-primary truncate">
                2. Manual Test Cases
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                {totalTestCases} generated · Ready
              </p>
            </div>
          </div>
        </div>

        <div
          className={`p-gutter-sm rounded-sm border flex items-center justify-between gap-gutter-sm ${
            isGenerating && generationStage === 3
              ? "bg-light-surface-container-lowest border-light-primary"
              : "bg-light-surface-container-low border-light-outline-variant"
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            {isGenerating && generationStage === 3 ? (
              <Loader2 className="w-4 h-4 text-light-primary animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Webhook className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="font-label text-label-md text-light-on-surface truncate">
                3. Rest Assured API
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                {raCount} Java specs · Synced
              </p>
            </div>
          </div>
        </div>

        <div
          className={`p-gutter-sm rounded-sm border flex items-center justify-between gap-gutter-sm ${
            isGenerating && generationStage === 4
              ? "bg-light-surface-container-lowest border-light-primary"
              : "bg-light-surface-container-low border-light-outline-variant"
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            {isGenerating && generationStage === 4 ? (
              <Loader2 className="w-4 h-4 text-light-primary animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Globe className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="font-label text-label-md text-light-on-surface truncate">
                4. Playwright TS UI
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                {pwCount} TS specs · Synced
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
