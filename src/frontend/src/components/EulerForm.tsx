import { InfoIcon } from "lucide-react";
import { useState } from "react";

interface FormErrors {
  f?: string;
  x0?: string;
  y0?: string;
  h?: string;
  n?: string;
}

interface EulerFormValues {
  f: string;
  x0: string;
  y0: string;
  h: string;
  n: string;
}

interface EulerFormProps {
  onCalculate: (
    f: string,
    x0: number,
    y0: number,
    h: number,
    n: bigint,
  ) => void;
  onReset: () => void;
  isLoading: boolean;
  backendError?: string | null;
}

const TOOLTIPS: Record<string, string> = {
  f: "Use x and y as variables. Examples: x + y, 2*x - y, x*y",
  h: "Positive number controlling step size. Smaller = more accurate but more steps.",
};

function isInvalidNum(val: string): boolean {
  return val === "" || Number.isNaN(Number(val));
}

export function EulerForm({
  onCalculate,
  onReset,
  isLoading,
  backendError,
}: EulerFormProps) {
  const [values, setValues] = useState<EulerFormValues>({
    f: "",
    x0: "0",
    y0: "1",
    h: "0.1",
    n: "10",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [tooltip, setTooltip] = useState<string | null>(null);

  function validate(): boolean {
    const errs: FormErrors = {};

    if (!values.f.trim()) {
      errs.f = "Function f(x, y) is required.";
    }
    if (isInvalidNum(values.x0)) {
      errs.x0 = "Initial x₀ must be a valid number.";
    }
    if (isInvalidNum(values.y0)) {
      errs.y0 = "Initial y₀ must be a valid number.";
    }

    const hNum = Number(values.h);
    if (isInvalidNum(values.h)) {
      errs.h = "Step size h must be a valid number.";
    } else if (hNum <= 0) {
      errs.h = "Step size h must be greater than 0.";
    }

    const nNum = Number(values.n);
    if (isInvalidNum(values.n) || !Number.isInteger(nNum)) {
      errs.n = "Number of iterations must be a whole number.";
    } else if (nNum < 1) {
      errs.n = "Minimum 1 iteration required.";
    } else if (nNum > 1000) {
      errs.n = "Maximum 1000 iterations allowed.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onCalculate(
      values.f.trim(),
      Number(values.x0),
      Number(values.y0),
      Number(values.h),
      BigInt(Math.round(Number(values.n))),
    );
  }

  function handleReset() {
    setValues({ f: "", x0: "0", y0: "1", h: "0.1", n: "10" });
    setErrors({});
    onReset();
  }

  function validateField(
    field: keyof EulerFormValues,
    errs: FormErrors,
  ): FormErrors {
    const next = { ...errs };
    if (field === "f") {
      if (!values.f.trim()) {
        next.f = "Function f(x, y) is required.";
      } else {
        next.f = undefined;
      }
    }
    if (field === "x0") {
      if (isInvalidNum(values.x0)) {
        next.x0 = "Must be a valid number.";
      } else {
        next.x0 = undefined;
      }
    }
    if (field === "y0") {
      if (isInvalidNum(values.y0)) {
        next.y0 = "Must be a valid number.";
      } else {
        next.y0 = undefined;
      }
    }
    if (field === "h") {
      const hNum = Number(values.h);
      if (isInvalidNum(values.h)) {
        next.h = "Must be a valid number.";
      } else if (hNum <= 0) {
        next.h = "Must be greater than 0.";
      } else {
        next.h = undefined;
      }
    }
    if (field === "n") {
      const nNum = Number(values.n);
      if (isInvalidNum(values.n) || !Number.isInteger(nNum)) {
        next.n = "Must be a whole number.";
      } else if (nNum < 1) {
        next.n = "Minimum 1.";
      } else if (nNum > 1000) {
        next.n = "Maximum 1000.";
      } else {
        next.n = undefined;
      }
    }
    return next;
  }

  function handleBlur(field: keyof EulerFormValues) {
    setErrors((prev) => validateField(field, prev));
  }

  const allFilled =
    values.f.trim() &&
    values.x0 !== "" &&
    values.y0 !== "" &&
    values.h !== "" &&
    values.n !== "";

  return (
    <form onSubmit={handleSubmit} className="form-section" noValidate>
      {/* f(x,y) */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <label
            htmlFor="field-f"
            className="text-sm font-medium text-foreground"
          >
            Function f(x, y)
          </label>
          <button
            type="button"
            aria-label="Info about function syntax"
            className="text-muted-foreground hover:text-primary transition-smooth focus:outline-none focus:ring-2 focus:ring-primary rounded-sm"
            onMouseEnter={() => setTooltip("f")}
            onMouseLeave={() => setTooltip(null)}
            onFocus={() => setTooltip("f")}
            onBlur={() => setTooltip(null)}
          >
            <InfoIcon size={14} />
          </button>
        </div>
        {tooltip === "f" && (
          <p className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-sm border border-border">
            {TOOLTIPS.f}
          </p>
        )}
        <input
          id="field-f"
          type="text"
          className={`input-field font-mono text-sm ${errors.f ? "border-destructive focus:ring-destructive" : ""}`}
          placeholder="e.g. x + y  or  2*x - y"
          value={values.f}
          onChange={(e) => setValues((v) => ({ ...v, f: e.target.value }))}
          onBlur={() => handleBlur("f")}
          data-ocid="input-f"
          aria-invalid={!!errors.f}
          aria-describedby={errors.f ? "error-f" : undefined}
        />
        {errors.f && (
          <p id="error-f" className="text-xs text-destructive" role="alert">
            {errors.f}
          </p>
        )}
      </div>

      {/* x0 and y0 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="field-x0"
            className="text-sm font-medium text-foreground"
          >
            Initial x₀
          </label>
          <input
            id="field-x0"
            type="number"
            step="any"
            className={`input-field font-mono text-sm ${errors.x0 ? "border-destructive" : ""}`}
            placeholder="0"
            value={values.x0}
            onChange={(e) => setValues((v) => ({ ...v, x0: e.target.value }))}
            onBlur={() => handleBlur("x0")}
            data-ocid="input-x0"
            aria-invalid={!!errors.x0}
          />
          {errors.x0 && (
            <p className="text-xs text-destructive" role="alert">
              {errors.x0}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <label
            htmlFor="field-y0"
            className="text-sm font-medium text-foreground"
          >
            Initial y₀
          </label>
          <input
            id="field-y0"
            type="number"
            step="any"
            className={`input-field font-mono text-sm ${errors.y0 ? "border-destructive" : ""}`}
            placeholder="1"
            value={values.y0}
            onChange={(e) => setValues((v) => ({ ...v, y0: e.target.value }))}
            onBlur={() => handleBlur("y0")}
            data-ocid="input-y0"
            aria-invalid={!!errors.y0}
          />
          {errors.y0 && (
            <p className="text-xs text-destructive" role="alert">
              {errors.y0}
            </p>
          )}
        </div>
      </div>

      {/* h and n */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <label
              htmlFor="field-h"
              className="text-sm font-medium text-foreground"
            >
              Step size h
            </label>
            <button
              type="button"
              aria-label="Info about step size"
              className="text-muted-foreground hover:text-primary transition-smooth focus:outline-none focus:ring-2 focus:ring-primary rounded-sm"
              onMouseEnter={() => setTooltip("h")}
              onMouseLeave={() => setTooltip(null)}
              onFocus={() => setTooltip("h")}
              onBlur={() => setTooltip(null)}
            >
              <InfoIcon size={14} />
            </button>
          </div>
          {tooltip === "h" && (
            <p className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-sm border border-border">
              {TOOLTIPS.h}
            </p>
          )}
          <input
            id="field-h"
            type="number"
            step="any"
            className={`input-field font-mono text-sm ${errors.h ? "border-destructive" : ""}`}
            placeholder="0.1"
            value={values.h}
            onChange={(e) => setValues((v) => ({ ...v, h: e.target.value }))}
            onBlur={() => handleBlur("h")}
            data-ocid="input-h"
            aria-invalid={!!errors.h}
          />
          {errors.h && (
            <p className="text-xs text-destructive" role="alert">
              {errors.h}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <label
            htmlFor="field-n"
            className="text-sm font-medium text-foreground"
          >
            Iterations n
          </label>
          <input
            id="field-n"
            type="number"
            step="1"
            min="1"
            max="1000"
            className={`input-field font-mono text-sm ${errors.n ? "border-destructive" : ""}`}
            placeholder="10"
            value={values.n}
            onChange={(e) => setValues((v) => ({ ...v, n: e.target.value }))}
            onBlur={() => handleBlur("n")}
            data-ocid="input-n"
            aria-invalid={!!errors.n}
          />
          {errors.n && (
            <p className="text-xs text-destructive" role="alert">
              {errors.n}
            </p>
          )}
        </div>
      </div>

      {backendError && (
        <div
          className="rounded-sm border border-destructive/50 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          role="alert"
          data-ocid="error-backend"
        >
          <strong>Error:</strong> {backendError}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!allFilled || isLoading}
          data-ocid="btn-calculate"
          aria-busy={isLoading}
        >
          {isLoading ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              Computing…
            </>
          ) : (
            "Calculate"
          )}
        </button>
        <button
          type="button"
          className="btn-secondary flex-1"
          onClick={handleReset}
          data-ocid="btn-reset"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
