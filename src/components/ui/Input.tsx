import type { ComponentPropsWithoutRef } from "react";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
    id: string;
    etiqueta: string;
}

const estiloInput =
    "w-full rounded-lg border border-border-default px-3 py-3 text-sm outline-none focus:border-brand-secondary";

export function Input({ id, etiqueta, className = "", ...atributos }: InputProps) {
    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-sm">
                {etiqueta}
            </label>
            <input
                {...atributos}
                id={id}
                className={`${estiloInput} ${className}`.trimEnd()}
            />
        </div>
    );
}
