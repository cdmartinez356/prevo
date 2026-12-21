import type { ComponentPropsWithRef, ReactNode } from "react";
import { CircleAlert } from "lucide-react";

export interface InputProps extends ComponentPropsWithRef<"input"> {
    id: string;
    etiqueta: string;
    prefijo?: ReactNode;
    sufijo?: ReactNode;
    mensajeError?: string | undefined;
}

export function Input({
    id,
    etiqueta,
    prefijo,
    sufijo,
    mensajeError,
    className = "",
    ...atributos
}: InputProps) {
    const invalido = mensajeError ? true : atributos["aria-invalid"];
    const idError = `${id}-error`;
    const descripcion = mensajeError
        ? [atributos["aria-describedby"], idError].filter(Boolean).join(" ")
        : atributos["aria-describedby"];
    const borde = invalido && invalido !== "false"
        ? "border-feedback-error focus-within:inset-ring-feedback-error"
        : "border-slate hover:not-focus-within:border-[color-mix(in_srgb,var(--color-slate)_75%,var(--color-ink))] focus-within:border-brand-secondary focus-within:inset-ring-brand-secondary";

    return (
        <div className="min-w-0">
            <label htmlFor={id} className="mb-1.5 block text-sm">
                {etiqueta}
            </label>
            <div className={`transicion-control flex h-11 w-full min-w-0 items-center gap-1.5 rounded-lg border px-3 text-sm focus-within:inset-ring-1 max-xl:h-[46px] max-xl:text-base has-disabled:bg-surface-interactiva has-disabled:hover:border-slate forced-colors:focus-within:outline forced-colors:focus-within:-outline-offset-2 forced-colors:focus-within:outline-[Highlight] ${borde}`}>
                {prefijo && (
                    <span aria-hidden="true" className="shrink-0 select-none text-text-secondary">
                        {prefijo}
                    </span>
                )}
                <input
                    {...atributos}
                    id={id}
                    aria-invalid={invalido}
                    aria-describedby={descripcion}
                    className={`h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-secondary ${className}`.trimEnd()}
                />
                {sufijo && (
                    <span aria-hidden="true" className="shrink-0 select-none text-xs text-text-secondary">
                        {sufijo}
                    </span>
                )}
            </div>
            <div className="espacio-error-campo" data-con-error={mensajeError ? "" : undefined}>
                <div className="min-h-0 overflow-hidden">
                    <p id={idError} className="error-campo mt-1.5 flex min-h-4 items-start gap-1 text-xs text-feedback-error" aria-hidden={!mensajeError}>
                        {mensajeError && <CircleAlert size={14} aria-hidden="true" className="mt-px shrink-0" />}
                        <span className="min-w-0 wrap-break-word">{mensajeError}</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
