"use client";

import { LoaderCircle, ArrowRight } from "lucide-react";
import { useFormStatus } from "react-dom";

export function LoginSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary auth-submit" disabled={pending}>
      {pending ? <LoaderCircle size={17} className="animate-spin" /> : <ArrowRight size={17} />}
      {pending ? "Opening your workspace…" : "Sign in securely"}
    </button>
  );
}
