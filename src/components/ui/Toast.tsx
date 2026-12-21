import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { IconButton } from "./IconButton";

export interface AvisoToast {
    id: number;
    titulo: string;
    mensaje: string;
}

const permanencia = 5000;

interface ToastProps {
    aviso: AvisoToast | null;
    onCerrar: (id: number) => void;
}

export function Toast({ aviso, onCerrar }: ToastProps) {
    const panel = useRef<HTMLDivElement>(null);
    const progreso = useRef<HTMLDivElement>(null);
    const [avisoEnSalida, setAvisoEnSalida] = useState<number | null>(null);
    const id = aviso?.id;
    const saliendo = id !== undefined && avisoEnSalida === id;

    const iniciarSalida = useCallback((idAviso: number) => {
        const elemento = panel.current;
        if (elemento) {
            const estilos = getComputedStyle(elemento);
            elemento.style.setProperty("--posicion-salida-toast", estilos.transform);
            elemento.style.setProperty("--opacidad-salida-toast", estilos.opacity);
        }
        setAvisoEnSalida(idAviso);
    }, []);

    useLayoutEffect(() => {
        const elemento = panel.current;
        const barra = progreso.current;
        if (id === undefined || !elemento || !barra) return;

        let vigente = true;
        const animacionesDelPanel = elemento.getAnimations();
        if (saliendo) {
            if (animacionesDelPanel.length === 0) {
                onCerrar(id);
            } else {
                void Promise.allSettled(animacionesDelPanel.map(animacion => animacion.finished)).then(() => {
                    if (vigente) onCerrar(id);
                });
            }
            return () => { vigente = false; };
        }

        const preferencia = window.matchMedia("(prefers-reduced-motion: reduce)");
        const trazado = new KeyframeEffect(barra, [], { duration: permanencia, fill: "both" });
        const reloj = new Animation(trazado, document.timeline);
        let punteroDentro = window.matchMedia("(any-hover: hover)").matches && elemento.matches(":hover");
        let focoDentro = elemento.contains(document.activeElement);
        let entradaTerminada = false;

        function actualizarMovimiento() {
            trazado.setKeyframes([
                { transform: "scaleX(1)" },
                { transform: preferencia.matches ? "scaleX(1)" : "scaleX(0)" }
            ]);
        }

        function sincronizarPausa() {
            if (!entradaTerminada || reloj.playState === "finished") return;
            if (punteroDentro || focoDentro) reloj.pause();
            else reloj.play();
        }

        function entrarPuntero(evento: PointerEvent) {
            if (evento.pointerType === "touch") return;
            punteroDentro = true;
            sincronizarPausa();
        }

        function salirPuntero(evento: PointerEvent) {
            if (evento.pointerType === "touch") return;
            punteroDentro = false;
            sincronizarPausa();
        }

        function entrarFoco() {
            focoDentro = true;
            sincronizarPausa();
        }

        function salirFoco(evento: FocusEvent) {
            focoDentro = evento.relatedTarget instanceof Node &&
                !!elemento?.contains(evento.relatedTarget);
            sincronizarPausa();
        }

        actualizarMovimiento();
        preferencia.addEventListener("change", actualizarMovimiento);
        elemento.addEventListener("pointerenter", entrarPuntero);
        elemento.addEventListener("pointerleave", salirPuntero);
        elemento.addEventListener("focusin", entrarFoco);
        elemento.addEventListener("focusout", salirFoco);

        void Promise.allSettled(animacionesDelPanel.map(animacion => animacion.finished)).then(() => {
            if (!vigente) return;
            entradaTerminada = true;
            reloj.currentTime = 0;
            sincronizarPausa();
            void reloj.finished.then(
                () => { if (vigente) iniciarSalida(id); },
                () => { /* El aviso se sustituyó, cerró o desmontó. */ }
            );
        });

        return () => {
            vigente = false;
            if (barra.isConnected && reloj.currentTime !== null) {
                barra.style.transform = getComputedStyle(barra).transform;
            }
            reloj.cancel();
            preferencia.removeEventListener("change", actualizarMovimiento);
            elemento.removeEventListener("pointerenter", entrarPuntero);
            elemento.removeEventListener("pointerleave", salirPuntero);
            elemento.removeEventListener("focusin", entrarFoco);
            elemento.removeEventListener("focusout", salirFoco);
        };
    }, [id, iniciarSalida, onCerrar, saliendo]);

    return (
        <div className="posicion-toast pointer-events-none fixed inset-x-0 z-50 flex justify-end overflow-x-clip">
            <div role="status" aria-atomic="true" className="sr-only">
                {aviso && <span key={aviso.id}>{aviso.titulo}. {aviso.mensaje}</span>}
            </div>
            {aviso && (
                <div
                    key={aviso.id}
                    ref={panel}
                    data-toast=""
                    data-toast-salida={saliendo || undefined}
                    className={`panel-toast relative isolate flex min-h-20 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border-suave bg-surface-default font-sans shadow-lg shadow-ink/15 xl:max-w-105 ${saliendo ? "" : "pointer-events-auto"}`}
                >
                    <div className="flex flex-1 items-center gap-3 px-3 pt-3 pb-2.5 sm:px-4">
                        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface-highlight text-brand-secondary">
                            <Check size={24} />
                        </span>
                        <div aria-hidden="true" className="min-w-0 flex-1 wrap-break-word">
                            <p className="text-sm font-semibold text-text-primary">{aviso.titulo}</p>
                            <p className="mt-0.5 text-xs text-text-secondary">{aviso.mensaje}</p>
                        </div>
                        <IconButton
                            icono={X}
                            variante="neutra"
                            aria-label="Cerrar notificación"
                            className="shrink-0 [&>svg]:size-4"
                            disabled={saliendo}
                            onClick={() => iniciarSalida(aviso.id)}
                        />
                    </div>
                    <div className="h-[3px] shrink-0 bg-surface-interactiva" aria-hidden="true">
                        <div ref={progreso} className="h-full origin-left bg-brand-secondary" />
                    </div>
                </div>
            )}
        </div>
    );
}
