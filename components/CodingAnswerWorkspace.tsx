"use client";

import { Braces, Code2 } from "lucide-react";

const languageOptions = [
  "Java",
  "Python",
  "C++",
  "JavaScript",
  "TypeScript",
  "Go",
  "Pseudocode"
];

type CodingAnswerWorkspaceProps = {
  approach: string;
  code: string;
  language: string;
  disabled: boolean;
  onApproachChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
};

export function CodingAnswerWorkspace({
  approach,
  code,
  language,
  disabled,
  onApproachChange,
  onCodeChange,
  onLanguageChange
}: CodingAnswerWorkspaceProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-100 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-black text-slate-800">
          <Code2 aria-hidden="true" size={17} />
          Shared coding workspace
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
          Language
          <select
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
            disabled={disabled}
            className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-900"
          >
            {languageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
        <div className="border-b border-slate-200 p-3 lg:border-b-0 lg:border-r">
          <label htmlFor="answer-approach" className="text-xs font-black uppercase text-slate-500">
            Approach and complexity
          </label>
          <textarea
            id="answer-approach"
            value={approach}
            onChange={(event) => onApproachChange(event.target.value)}
            disabled={disabled}
            rows={7}
            className="mt-2 min-h-40 w-full resize-y border-0 bg-transparent p-0 text-sm leading-6 text-slate-950 outline-none disabled:cursor-not-allowed disabled:text-slate-500"
            placeholder="Think aloud: data structure, steps, complexity and edge cases..."
          />
        </div>
        <div className="bg-slate-950 p-3 text-slate-100">
          <label
            htmlFor="answer-code"
            className="flex items-center gap-2 text-xs font-black uppercase text-slate-400"
          >
            <Braces aria-hidden="true" size={14} />
            Solution
          </label>
          <textarea
            id="answer-code"
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            disabled={disabled}
            rows={10}
            spellCheck={false}
            className="mt-2 min-h-56 w-full resize-y border-0 bg-transparent p-0 font-mono text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-600 disabled:cursor-not-allowed disabled:text-slate-500"
            placeholder="Write code or clear pseudocode here..."
          />
        </div>
      </div>
    </div>
  );
}
