import type { ComponentPropsWithoutRef, ReactNode } from "react";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
    id: string;
    etiqueta: string;
    prefijo?: ReactNode;
    sufijo?: ReactNode;
}

export function Input({
    id,
    etiqueta,
    prefijo,
    sufijo,
    className = "",
    ...atributos
}: InputProps) {
    const invalido = atributos["aria-invalid"];
    const borde = invalido && invalido !== "false"
        ? "border-feedback-error focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-feedback-error"
        : "border-slate focus-within:border-brand-secondary";

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-sm">
                {etiqueta}
            </label>
            <div className={`flex h-11 w-full items-center gap-1 rounded-lg border px-3 text-sm ${borde}`}>
                {prefijo && (
                    <span aria-hidden="true" className="shrink-0 select-none text-text-secondary">
                        {prefijo}
                    </span>
                )}
                <input
                    {...atributos}
                    id={id}
                    className={`h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-secondary ${className}`.trimEnd()}
                />
                {sufijo && (
                    <span aria-hidden="true" className="shrink-0 select-none text-xs text-text-secondary">
                        {sufijo}
                    </span>
                )}
            </div>
        </div>
    );
}
