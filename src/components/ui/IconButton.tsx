import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

export interface IconButtonProps extends Omit<
    ComponentPropsWithRef<"button">,
    "children" | "type"
> {
    "aria-label": string;
    icono: LucideIcon;
    variante: "marca" | "destructiva";
}

const estiloBoton =
    "cursor-pointer rounded-md p-2 max-xl:inline-grid max-xl:min-h-11 max-xl:min-w-11 max-xl:place-items-center " +
    "pointer-coarse:inline-grid pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:place-items-center disabled:cursor-default disabled:opacity-50 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary";

const estilosPorVariante = {
    marca: "text-brand-secondary enabled:hover:bg-brand-secondary/10",
    destructiva: "text-text-secondary enabled:hover:bg-red-50 enabled:hover:text-red-700"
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
