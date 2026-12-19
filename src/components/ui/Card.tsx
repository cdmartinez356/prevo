import type { ComponentPropsWithoutRef, ReactNode } from "react";

export interface CardProps extends ComponentPropsWithoutRef<"section"> {
    children: ReactNode;
    elemento?: "section" | "article";
    variante?: "panel" | "compacta";
}

export function Card({
    children,
    elemento: Elemento = "section",
    variante = "panel",
    className = "",
    ...atributos
}: CardProps) {
    const espaciado = variante === "panel" ? "p-6" : "p-4";

    return (
        <Elemento
            {...atributos}
            className={`rounded-xl border border-border-default ${espaciado} ${className}`.trimEnd()}
        >
            {children}
        </Elemento>
    );
}
