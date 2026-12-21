import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, Ref } from "react";
import { Check, Plus } from "lucide-react";

import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { evaluarCampoFormulario, normalizarCerosIniciales, obtenerDatosFinancieros, procesarEntradaPrestamo } from "../validaciones";
import { calcularPrestamo } from "../calculos";
import type { CampoPrestamo, DatosPrestamo, Prestamo } from "../tipos";
import { ResumenPrestamo } from "./ResumenPrestamo";

interface FormularioPrestamoProps {
    prestamoEnEdicion: Prestamo | null;
    prestamoEliminado: boolean;
    campoNombre: Ref<HTMLInputElement>;
    onGuardar: (datos: DatosPrestamo) => void;
    onCancelar: () => void;
}

const ordenCampos = ["prestatario", "monto", "tasaAnual", "meses"] as const;
type Entradas = Record<CampoPrestamo, string>;
type Errores = Partial<Record<CampoPrestamo, string | undefined>>;
type Seleccion = { entrada: HTMLInputElement; inicio: number; fin: number; direccion: "forward" | "backward" | "none" };

function leerSeleccion(entrada: HTMLInputElement): Seleccion {
    return {
        entrada,
        inicio: entrada.selectionStart ?? 0,
        fin: entrada.selectionEnd ?? 0,
        direccion: entrada.selectionDirection ?? "none"
    };
}

function entradasIniciales(prestamo: Prestamo | null): Entradas {
    return {
        prestatario: prestamo?.prestatario ?? "",
        monto: prestamo ? (prestamo.montoCentavos / 100).toFixed(2) : "",
        tasaAnual: prestamo ? (prestamo.tasaAnualCentesimas / 100).toFixed(2) : "",
        meses: prestamo ? String(prestamo.meses) : ""
    };
}

export function FormularioPrestamo({
    prestamoEnEdicion,
    prestamoEliminado,
    campoNombre,
    onGuardar,
    onCancelar
}: FormularioPrestamoProps) {

    const idEdicion = prestamoEnEdicion?.id ?? null;
    const editando = idEdicion !== null;
    const tarjetaFormulario = useRef<HTMLElement>(null);
    const formulario = useRef<HTMLFormElement>(null);
    const seleccionPrevia = useRef<Seleccion | null>(null);
    const seleccionComposicion = useRef<Seleccion | null>(null);
    const envioEnCurso = useRef(false);
    const [idFormulario, setIdFormulario] = useState(idEdicion);
    const [entradas, setEntradas] = useState(() => entradasIniciales(prestamoEnEdicion));
    const [errores, setErrores] = useState<Errores>({});
    const [composicion, setComposicion] = useState<{ campo: CampoPrestamo; valor: string } | null>(null);
    const [restaurarSeleccion, setRestaurarSeleccion] = useState<Seleccion | null>(null);
    const [focoPendiente, setFocoPendiente] = useState<{ campo: CampoPrestamo } | null>(null);
    const [anuncio, setAnuncio] = useState("");
    const [errorGuardado, setErrorGuardado] = useState("");

    if (idFormulario !== idEdicion) {
        setIdFormulario(idEdicion);
        setEntradas(entradasIniciales(prestamoEnEdicion));
        setErrores({});
        setComposicion(null);
        setRestaurarSeleccion(null);
        setFocoPendiente(null);
        setAnuncio("");
        setErrorGuardado("");
    }

    useEffect(() => {
        const elemento = formulario.current;
        function guardarSeleccion(evento: Event) {
            if (evento.target instanceof HTMLInputElement) seleccionPrevia.current = leerSeleccion(evento.target);
        }
        elemento?.addEventListener("beforeinput", guardarSeleccion);
        return () => elemento?.removeEventListener("beforeinput", guardarSeleccion);
    }, []);

    useLayoutEffect(() => {
        seleccionPrevia.current = null;
        seleccionComposicion.current = null;
        if (idEdicion) {
            const nombre = formulario.current?.elements.namedItem("prestatario");
            if (!(nombre instanceof HTMLInputElement)) return;
            const tarjeta = tarjetaFormulario.current;
            if (tarjeta && window.matchMedia("(width < 80rem)").matches) {
                const margen = Number.parseFloat(getComputedStyle(tarjeta).scrollMarginTop);
                if (Math.abs(tarjeta.getBoundingClientRect().top - margen) > 1) {
                    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    tarjeta.scrollIntoView({ block: "start", behavior: reducido ? "auto" : "smooth" });
                }
                nombre.focus({ preventScroll: true });
            } else {
                nombre.focus();
            }
        }
    }, [idEdicion]);

    useLayoutEffect(() => {
        envioEnCurso.current = false;
    }, [entradas]);

    useLayoutEffect(() => {
        const entrada = focoPendiente && formulario.current?.elements.namedItem(focoPendiente.campo);
        if (entrada instanceof HTMLInputElement) entrada.focus();
    }, [focoPendiente]);

    useLayoutEffect(() => {
        if (!restaurarSeleccion) return;
        const { entrada, inicio, fin, direccion } = restaurarSeleccion;
        if (document.activeElement === entrada) entrada.setSelectionRange(inicio, fin, direccion);
    }, [restaurarSeleccion]);

    const datosFinancieros = obtenerDatosFinancieros(entradas.monto, entradas.tasaAnual, entradas.meses);
    const resultado = datosFinancieros ? calcularPrestamo(datosFinancieros) : null;

    function actualizarCampo(campo: CampoPrestamo, entrada: HTMLInputElement, seleccion: Seleccion | null) {
        const valor = entrada.value;
        const { aceptar, error } = evaluarCampoFormulario(campo, valor, true);
        setErrores(actuales => ({ ...actuales, [campo]: error }));
        if (!aceptar) {
            setAnuncio(error ?? "");
            setRestaurarSeleccion(seleccion?.entrada === entrada ? { ...seleccion } : leerSeleccion(entrada));
            return;
        }
        setEntradas(actuales => ({ ...actuales, [campo]: valor }));
        setAnuncio("");
        setErrorGuardado("");
    }

    function manejarPegado(campo: CampoPrestamo, evento: ClipboardEvent<HTMLInputElement>) {
        const { inicio, fin } = leerSeleccion(evento.currentTarget);
        const valor = evento.currentTarget.value;
        const candidato = valor.slice(0, inicio) + evento.clipboardData.getData("text/plain") + valor.slice(fin);
        const { aceptar, error } = evaluarCampoFormulario(campo, candidato, true);
        if (aceptar) return;
        evento.preventDefault();
        setErrores(actuales => ({ ...actuales, [campo]: error }));
        setAnuncio(error ?? "");
    }

    function propiedadesCampo(campo: CampoPrestamo) {
        return {
            name: campo,
            required: true,
            value: composicion?.campo === campo ? composicion.valor : entradas[campo],
            mensajeError: errores[campo],
            onChange: (evento: FormEvent<HTMLInputElement>) => {
                const entrada = evento.currentTarget;
                if (seleccionComposicion.current?.entrada === entrada) {
                    setComposicion({ campo, valor: entrada.value });
                } else {
                    const seleccion = seleccionPrevia.current;
                    seleccionPrevia.current = null;
                    actualizarCampo(campo, entrada, seleccion);
                }
            },
            onBlur: () => {
                const { error } = evaluarCampoFormulario(campo, entradas[campo], false);
                if (campo !== "prestatario") {
                    const normalizado = normalizarCerosIniciales(campo, entradas[campo]);
                    if (normalizado !== entradas[campo]) {
                        setEntradas(actuales => ({ ...actuales, [campo]: normalizado }));
                    }
                }
                if (error && error !== errores[campo]) setAnuncio(error);
                setErrores(actuales => ({ ...actuales, [campo]: error }));
            },
            onPaste: (evento: ClipboardEvent<HTMLInputElement>) => manejarPegado(campo, evento),
            onCompositionStart: (evento: FormEvent<HTMLInputElement>) => {
                seleccionComposicion.current = leerSeleccion(evento.currentTarget);
            },
            onCompositionEnd: (evento: FormEvent<HTMLInputElement>) => {
                const seleccion = seleccionComposicion.current;
                seleccionComposicion.current = null;
                seleccionPrevia.current = null;
                setComposicion(null);
                actualizarCampo(campo, evento.currentTarget, seleccion);
            }
        };
    }

    function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (prestamoEliminado || envioEnCurso.current || seleccionComposicion.current) return;
        setErrorGuardado("");
        const erroresEnvio: Errores = {};
        for (const campo of ordenCampos) {
            erroresEnvio[campo] = evaluarCampoFormulario(campo, entradas[campo], false).error;
        }

        const validacion = procesarEntradaPrestamo(entradas.prestatario, entradas.monto, entradas.tasaAnual, entradas.meses);
        if (!validacion.valido) {
            for (const { campo, error } of validacion.errores) erroresEnvio[campo] ??= error;
        }
        setErrores(erroresEnvio);
        const primerCampo = ordenCampos.find(campo => erroresEnvio[campo]);
        if (primerCampo) {
            const campoYaEnfocado = evento.currentTarget.elements.namedItem(primerCampo) === document.activeElement;
            setAnuncio(campoYaEnfocado ? erroresEnvio[primerCampo] ?? "" : "");
            setFocoPendiente({ campo: primerCampo });
            return;
        }
        if (!validacion.valido) return;

        envioEnCurso.current = true;
        try {
            onGuardar(validacion.prestamo);
            setEntradas(entradasIniciales(null));
            setAnuncio("");
        } catch {
            envioEnCurso.current = false;
            setErrorGuardado("No se pudo guardar el préstamo. Inténtalo nuevamente.");
        }
    }

    return (
        <>
            <Card ref={tarjetaFormulario} className="@container max-md:p-4 max-xl:scroll-mt-[calc(var(--altura-header-mobile)+1.75rem)]">

                <h2 key={editando ? "editar" : "nuevo"} className="modo-formulario mb-3 text-xl font-semibold">
                    {editando ? "Editar préstamo" : "Nuevo préstamo"}
                </h2>

                <form
                    ref={formulario}
                    className="space-y-4"
                    onSubmit={manejarEnvio}
                    autoComplete="off"
                    noValidate
                >

                    <Input
                        ref={campoNombre}
                        id="prestatario"
                        etiqueta="Nombre del cliente"
                        type="text"
                        placeholder="Ej. María López"
                        {...propiedadesCampo("prestatario")}
                    />

                    <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 md:gap-4 md:@max-[29rem]:grid-cols-[minmax(0,1.2fr)_minmax(0,.9fr)_minmax(0,.9fr)]">

                        <div className="col-span-2 min-w-0 md:col-span-1">
                            <Input
                                id="monto"
                                etiqueta="Monto"
                                type="text"
                                inputMode="decimal"
                                placeholder="0.00"
                                prefijo="$"
                                sufijo="USD"
                                {...propiedadesCampo("monto")}
                            />
                        </div>

                        <Input
                            id="tasaAnual"
                            etiqueta="Interés anual"
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            sufijo="%"
                            {...propiedadesCampo("tasaAnual")}
                        />

                        <Input
                            id="meses"
                            etiqueta="Plazo"
                            type="text"
                            inputMode="numeric"
                            placeholder="12"
                            sufijo={
                                <span className="inline-block border-l border-border-default py-0.5 pl-2">
                                    Meses
                                </span>
                            }
                            {...propiedadesCampo("meses")}
                        />

                    </div>

                    <div className="flex gap-3">

                        {editando && (
                            <button
                                type="button"
                                onClick={onCancelar}
                                className="transicion-control cursor-pointer rounded-lg border border-border-default px-4 py-3 text-sm enabled:hover:bg-brand-secondary/10 enabled:active:bg-border-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                        )}

                        <button
                            type="submit"
                            aria-disabled={prestamoEliminado || undefined}
                            className="transicion-control flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-primary py-3 text-sm font-medium hover:not-aria-disabled:bg-brand-primary/80 active:not-aria-disabled:bg-brand-primary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary aria-disabled:cursor-default aria-disabled:opacity-50"
                        >
                            {editando
                                ? <Check size={20} aria-hidden="true" />
                                : <Plus size={20} aria-hidden="true" />
                            }

                            {editando ? "Guardar cambios" : "Nuevo préstamo"}
                        </button>

                    </div>

                    {(prestamoEliminado || errorGuardado) && (
                        <p role="alert" className="text-sm text-feedback-error">
                            {prestamoEliminado
                                ? "El préstamo se eliminó en otra pestaña. Puedes copiar el borrador o cancelar la edición."
                                : errorGuardado}
                        </p>
                    )}

                </form>
                <div role="status" className="sr-only">{anuncio}</div>

            </Card>

            <ResumenPrestamo
                capitalCentavos={datosFinancieros?.montoCentavos ?? 0}
                resultado={resultado}
            />
        </>
    );
}
