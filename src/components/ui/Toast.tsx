import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import { IconButton } from "./IconButton";

export interface AvisoToast {
    id: number;
    mensaje: string;
}

interface ToastProps {
    aviso: AvisoToast | null;
    onCerrar: (id: number) => void;
}

export function Toast({ aviso, onCerrar }: ToastProps) {
    const contenedor = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const elemento = contenedor.current;
        if (!aviso || !elemento) return;

        const { id } = aviso;
        let restante = 4000;
        let inicio = 0;
        let temporizador: number | undefined;

        function reanudar() {
            if (temporizador !== undefined) return;

            inicio = performance.now();
            temporizador = window.setTimeout(() => onCerrar(id), restante);
        }

        function pausar() {
            if (temporizador === undefined) return;

            window.clearTimeout(temporizador);
            temporizador = undefined;
            restante = Math.max(0, restante - (performance.now() - inicio));
        }

        function manejarSalidaDeFoco(evento: FocusEvent) {
            const destino = evento.relatedTarget;
            if (!(destino instanceof Node && elemento?.contains(destino))) {
                reanudar();
            }
        }

        elemento.addEventListener("focusin", pausar);
        elemento.addEventListener("focusout", manejarSalidaDeFoco);
        if (!elemento.matches(":focus-within")) reanudar();

        return () => {
            window.clearTimeout(temporizador);
            elemento.removeEventListener("focusin", pausar);
            elemento.removeEventListener("focusout", manejarSalidaDeFoco);
        };
    }, [aviso, onCerrar]);

    return (
        <div className="pointer-events-none fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] z-50 sm:inset-x-auto sm:right-6 sm:bottom-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
            <div
                ref={contenedor}
                className={aviso
                    ? "pointer-events-auto flex items-center gap-3 rounded-xl border border-border-default bg-surface-default px-3 py-2 font-sans text-text-primary shadow-sm"
                    : undefined}
            >
                {aviso && (
                    <span aria-hidden="true" className="shrink-0 rounded-full bg-surface-highlight p-2 text-brand-secondary">
                        <Check size={16} />
                    </span>
                )}
                <p role="status" aria-atomic="true" className="text-sm font-medium">
                    {aviso && <span key={aviso.id}>{aviso.mensaje}</span>}
                </p>
                {aviso && (
                    <IconButton
                        icono={X}
                        variante="marca"
                        aria-label="Cerrar notificación"
                        className="ml-auto shrink-0"
                        onClick={() => onCerrar(aviso.id)}
                    />
                )}
            </div>
        </div>
    );
}
