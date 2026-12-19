import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { CircleAlert } from "lucide-react";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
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
        ? "border-feedback-error focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-feedback-error"
        : "border-slate focus-within:border-brand-secondary";

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-sm">
                {etiqueta}
            </label>
            <div className={`flex h-11 w-full items-center gap-1 rounded-lg border px-3 text-sm max-xl:h-[46px] max-xl:text-base ${borde}`}>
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
            {mensajeError && (
                <p id={idError} role="alert" className="mt-1.5 flex items-baseline gap-1 text-xs text-feedback-error">
                    <CircleAlert size={14} aria-hidden="true" className="shrink-0 self-center" />
                    <span>{mensajeError}</span>
                </p>
            )}
        </div>
    );
}
