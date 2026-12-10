"use client";

import { useFormStatus } from "react-dom";

export default function GenerateButton({ chainName, disabled }) {
  const { pending } = useFormStatus();
  return (
    <button className="primary" type="submit" disabled={disabled || pending} aria-live="polite">
      {pending ? "Running prompt chain…" : `Generate with ${chainName} →`}
    </button>
  );
}
