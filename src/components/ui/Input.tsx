import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import { Field, fieldClasses, fieldErrorClasses } from "./Field";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <Field label={label} error={error} htmlFor={inputId}>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          className={cn(fieldClasses, error && fieldErrorClasses, className)}
          {...props}
        />
      </Field>
    );
  },
);

Input.displayName = "Input";
