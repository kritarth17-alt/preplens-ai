import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { AlertCircle, ArrowRight, Check, FileUp, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/samples';
import { extractResumeFile } from '../lib/api';
import type { SampleTrackId } from '../types';

interface NewAnalysisViewProps {
  resumeText: string;
  jobDescription: string;
  selectedSampleTrack: SampleTrackId;
  onResumeChange: (value: string) => void;
  onJobDescriptionChange: (value: string) => void;
  onSelectSampleTrack: (track: SampleTrackId) => void;
  onLoadSample: (track: SampleTrackId) => void;
  onRunAnalysis: () => Promise<void>;
  isAnalyzing: boolean;
  errorMessage: string | null;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function NewAnalysisView({
  resumeText,
  jobDescription,
  selectedSampleTrack,
  onResumeChange,
  onJobDescriptionChange,
  onSelectSampleTrack,
  onLoadSample,
  onRunAnalysis,
  isAnalyzing,
  errorMessage,
}: NewAnalysisViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const trackList: SampleTrackId[] = ['engineering', 'pm', 'ai'];

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadStatus(null);
    setIsExtracting(true);
    try {
      const result = await extractResumeFile(file);
      onResumeChange(result.text);
      setUploadStatus({
        type: 'success',
        message: `Extracted text from ${result.fileName}`,
      });
    } catch (err) {
      setUploadStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to extract text from file.',
      });
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  const canAnalyze =
    !isAnalyzing &&
    !isExtracting &&
    resumeText.trim().length >= 40 &&
    jobDescription.trim().length >= 40;

  return (
    <div className="space-y-6">
      {/* Top Section Header + One-Click Sample Switcher */}
      <div className="flex flex-col gap-4 border-b border-[#27272A] pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            New Resume Gap Analysis
          </h1>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">
            Paste or upload your resume and compare it directly against a target job description.
          </p>
        </div>

        {/* Sample Track Switcher & 1-Click Load Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Sample career track"
            className="inline-flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#111114] p-1"
          >
            {trackList.map((trackId) => {
              const preset = SAMPLE_PRESETS[trackId];
              const isSelected = selectedSampleTrack === trackId;
              return (
                <button
                  key={trackId}
                  type="button"
                  onClick={() => onSelectSampleTrack(trackId)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#27272A] text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setUploadStatus(null);
              onLoadSample(selectedSampleTrack);
            }}
            disabled={isAnalyzing || isExtracting}
            className="inline-flex items-center gap-2 rounded-lg border border-[#27272A] bg-[#18181B] px-3.5 py-2 text-xs font-medium text-[#E4E4E7] hover:border-[#3F3F46] hover:bg-[#27272A] disabled:opacity-50 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
            Load Sample Resume &amp; JD
          </button>
        </div>
      </div>

      {/* Dual Input Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Panel 1: Resume Text + PDF/TXT Upload */}
        <section className="flex flex-col rounded-xl border border-[#27272A] bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] px-5 py-4">
            <div>
              <label
                htmlFor="resume-textarea"
                className="font-display text-sm font-semibold text-white"
              >
                Paste Your Resume Text
              </label>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#71717A]">
                {countWords(resumeText)} words
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,application/pdf,text/plain"
                onChange={handleFileSelect}
                className="hidden"
                aria-label="Upload PDF or TXT resume"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting || isAnalyzing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#18181B] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-[#3B82F6]/60 hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" aria-hidden="true" />
                    Extracting...
                  </>
                ) : (
                  <>
                    <FileUp className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                    Upload PDF / TXT
                  </>
                )}
              </button>

              {resumeText.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onResumeChange('');
                    setUploadStatus(null);
                  }}
                  disabled={isAnalyzing}
                  title="Clear resume text"
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#A1A1AA] hover:bg-[#18181B] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {uploadStatus && (
            <div
              className={`flex items-center gap-2 border-b border-[#27272A] px-5 py-2.5 text-xs ${
                uploadStatus.type === 'success'
                  ? 'bg-emerald-500/5 text-emerald-400'
                  : 'bg-rose-500/5 text-rose-400'
              }`}
            >
              {uploadStatus.type === 'success' ? (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{uploadStatus.message}</span>
            </div>
          )}

          <textarea
            id="resume-textarea"
            value={resumeText}
            onChange={(e) => onResumeChange(e.target.value)}
            disabled={isAnalyzing || isExtracting}
            placeholder="Paste your resume text here, or click Upload PDF / TXT above to extract text automatically..."
            rows={16}
            className="w-full flex-1 resize-y bg-transparent p-5 text-sm leading-relaxed text-[#E4E4E7] placeholder:text-[#52525B] focus:outline-none disabled:opacity-60"
          />
        </section>

        {/* Panel 2: Target Job Description */}
        <section className="flex flex-col rounded-xl border border-[#27272A] bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] px-5 py-4">
            <div>
              <label
                htmlFor="jd-textarea"
                className="font-display text-sm font-semibold text-white"
              >
                Paste Target Job Description (JD)
              </label>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#71717A]">
                {countWords(jobDescription)} words
              </p>
            </div>

            {jobDescription.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onJobDescriptionChange('')}
                disabled={isAnalyzing}
                title="Clear job description"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#A1A1AA] hover:bg-[#18181B] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          <textarea
            id="jd-textarea"
            value={jobDescription}
            onChange={(e) => onJobDescriptionChange(e.target.value)}
            disabled={isAnalyzing}
            placeholder="Paste the full target job description including responsibilities, required skills, and tools..."
            rows={16}
            className="w-full flex-1 resize-y bg-transparent p-5 text-sm leading-relaxed text-[#E4E4E7] placeholder:text-[#52525B] focus:outline-none disabled:opacity-60"
          />
        </section>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3.5 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Primary Action Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#27272A] bg-[#111114] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#A1A1AA]">
          {isAnalyzing ? (
            <span className="inline-flex items-center gap-2 text-[#E4E4E7]">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" aria-hidden="true" />
              Evaluating skill alignment, tooling gaps, and crafting 3 tailored bullet rewrites...
            </span>
          ) : canAnalyze ? (
            <span>Ready to run structured Gemini gap analysis and generate 3 bullet rewrites.</span>
          ) : (
            <span>
              Provide at least 40 characters in both panels—or click &ldquo;Load Sample Resume &amp;
              JD&rdquo; above.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRunAnalysis}
          disabled={!canAnalyze}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Running Gap Analysis...
            </>
          ) : (
            <>
              Run Gap Analysis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
