import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

export interface IconButtonProps extends Omit<
    ComponentPropsWithRef<"button">,
    "children" | "type"
> {
    "aria-label": string;
    icono: LucideIcon;
    variante: "marca" | "editar" | "destructiva" | "navegacion" | "neutra";
}

const estiloBoton =
    "transicion-control cursor-pointer p-2 max-xl:inline-grid max-xl:min-h-11 max-xl:min-w-11 max-xl:place-items-center " +
    "pointer-coarse:inline-grid pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:place-items-center disabled:cursor-default disabled:opacity-50 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary";

const estilosPorVariante = {
    marca: "rounded-md text-brand-secondary enabled:hover:bg-brand-secondary/10",
    editar: "rounded-md text-brand-secondary enabled:hover:bg-marca-interactiva enabled:active:bg-brand-primary",
    destructiva: "rounded-md text-text-secondary enabled:hover:bg-error-interactivo enabled:hover:text-feedback-error enabled:active:bg-error-presionado enabled:active:text-feedback-error",
    navegacion: "rounded-lg text-brand-secondary enabled:hover:bg-surface-interactiva enabled:active:bg-border-suave",
    neutra: "rounded-md text-text-secondary enabled:hover:bg-surface-interactiva enabled:active:bg-border-suave"
};

export function IconButton({
    icono: Icono,
    variante,
    className = "",
    ...atributos
}: IconButtonProps) {
    return (
        <button
            {...atributos}
            type="button"
            className={`${estiloBoton} ${estilosPorVariante[variante]} ${className}`.trimEnd()}
        >
            <Icono size={18} aria-hidden="true" focusable="false" />
        </button>
    );
}
