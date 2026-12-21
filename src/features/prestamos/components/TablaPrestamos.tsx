import { useId, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { CircleAlert, ClipboardList, Pencil, Trash2, X } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { IconButton } from "../../../components/ui/IconButton";
import { abrirDialogo, cerrarDialogo } from "../../../components/ui/cerrarDialogo";
import { formatearMoneda } from "../formato";

import type { Prestamo } from "../tipos";
import { calcularPrestamo } from "../calculos";

interface TablaPrestamosProps {
    prestamos: Prestamo[];
    onEditar: (id: string) => void;
    onEliminar: (id: string) => void;
}

const separadores =
    "xl:[&>*+*]:relative xl:[&>*+*]:before:pointer-events-none xl:[&>*+*]:before:absolute " +
    "xl:[&>*+*]:before:inset-y-3 xl:[&>*+*]:before:left-0 xl:[&>*+*]:before:w-px xl:[&>*+*]:before:bg-border-default";

function estaEnBackdrop(evento: MouseEvent<HTMLDialogElement>): boolean {
    if (evento.target !== evento.currentTarget) return false;
    const { left, right, top, bottom } = evento.currentTarget.getBoundingClientRect();
    return evento.clientX < left || evento.clientX >= right ||
        evento.clientY < top || evento.clientY >= bottom;
}

export function TablaPrestamos({
    prestamos,
    onEditar,
    onEliminar
}: TablaPrestamosProps) {

    const [prestamoSeleccionado, setPrestamoSeleccionado] = useState<Prestamo | null>(null);
    const [error, setError] = useState("");
    const dialogo = useRef<HTMLDialogElement>(null);
    const accionesConfirmacion = useRef<HTMLDivElement>(null);
    const punteroExterior = useRef<number | null>(null);
    const botonCancelar = useRef<HTMLButtonElement>(null);
    const focoAlReordenar = useRef<HTMLButtonElement | null>(null);
    const [accionesVerticales, setAccionesVerticales] = useState(false);
    const botonOrigen = useRef<HTMLButtonElement | null>(null);
    const encabezadoTabla = useRef<HTMLHeadingElement>(null);
    const idTitulo = useId();
    const idDescripcion = useId();
    const idDatos = useId();
    const idAdvertencia = useId();

    useLayoutEffect(() => {
        if (prestamoSeleccionado) {
            abrirDialogo(dialogo.current);
            botonCancelar.current?.focus();
            return;
        }

        const origen = botonOrigen.current;
        if (origen) {
            const destino = origen.getClientRects().length ? origen : encabezadoTabla.current;
            destino?.focus({ preventScroll: true });
            botonOrigen.current = null;
        }
    }, [prestamoSeleccionado]);

    useLayoutEffect(() => {
        const contenedor = accionesConfirmacion.current;
        const elemento = dialogo.current;
        if (!prestamoSeleccionado || !contenedor || !elemento) {
            focoAlReordenar.current = null;
            return;
        }

        focoAlReordenar.current?.focus({ preventScroll: true });
        focoAlReordenar.current = null;

        function actualizarOrden() {
            if (!contenedor || !elemento?.open) return;
            const vertical = getComputedStyle(contenedor).flexDirection === "column";
            if (vertical === accionesVerticales) return;

            const activo = document.activeElement;
            focoAlReordenar.current = activo instanceof HTMLButtonElement && contenedor.contains(activo)
                ? activo
                : null;
            setAccionesVerticales(vertical);
        }

        actualizarOrden();
        const observador = new ResizeObserver(actualizarOrden);
        observador.observe(elemento);
        return () => observador.disconnect();
    }, [prestamoSeleccionado, accionesVerticales]);

    function solicitarEliminacion(prestamo: Prestamo, origen: HTMLButtonElement) {
        botonOrigen.current = origen;
        setPrestamoSeleccionado(prestamo);
    }

    function cerrarConfirmacion() {
        punteroExterior.current = null;
        void cerrarDialogo(dialogo.current);
    }

    function limpiarConfirmacion() {
        if (dialogo.current?.open) return;
        setPrestamoSeleccionado(null);
        setError("");
    }

    function confirmarEliminacion() {
        if (!prestamoSeleccionado || dialogo.current?.hasAttribute("data-saliendo")) return;

        try {
            onEliminar(prestamoSeleccionado.id);
            cerrarConfirmacion();
        } catch {
            setError("No se pudo eliminar el préstamo. Inténtalo nuevamente.");
        }
    }

    function accionesPrestamo(prestamo: Prestamo) {
        return (
            <>
                <IconButton
                    icono={Pencil}
                    variante="editar"
                    aria-label={`Editar préstamo de ${prestamo.prestatario}`}
                    className="[&>svg]:size-4"
                    onClick={() => onEditar(prestamo.id)}
                />
                <IconButton
                    icono={Trash2}
                    variante="destructiva"
                    aria-label={`Eliminar préstamo de ${prestamo.prestatario}`}
                    className="[&>svg]:size-4"
                    onClick={(evento) => solicitarEliminacion(prestamo, evento.currentTarget)}
                />
            </>
        );
    }

    const registros = prestamos.map(prestamo => {
        const resultado = calcularPrestamo(prestamo);

        return {
            prestamo,
            monto: formatearMoneda(prestamo.montoCentavos),
            tasa: `${prestamo.tasaAnualCentesimas / 100}%`,
            plazo: `${prestamo.meses} ${prestamo.meses === 1 ? "mes" : "meses"}`,
            cuota: formatearMoneda(resultado.cuotaCentavos),
            total: formatearMoneda(resultado.totalCentavos)
        };
    });

    const estadoVacio = (
        <>
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-brand-secondary/10 text-brand-secondary">
                <ClipboardList size={22} aria-hidden="true" />
            </div>
            <p className="mt-2 text-base font-medium text-text-primary">No hay préstamos registrados</p>
            <p className="mt-2 text-sm text-text-secondary">Registra tu primer préstamo para comenzar.</p>
        </>
    );

    const cancelar = (
        <button
            key="cancelar"
            ref={botonCancelar}
            type="button"
            onClick={cerrarConfirmacion}
            className="transicion-control cursor-pointer rounded-lg border border-border-default bg-surface-default px-4 py-3 text-sm font-medium enabled:hover:bg-brand-secondary/10 enabled:active:bg-border-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
        >
            Cancelar
        </button>
    );
    const eliminar = (
        <button
            key="eliminar"
            type="button"
            onClick={confirmarEliminacion}
            className="transicion-control flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-feedback-error/10 px-4 py-3 text-sm font-medium text-feedback-error enabled:hover:bg-feedback-error/15 enabled:active:bg-feedback-error/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-feedback-error disabled:cursor-default disabled:opacity-50"
        >
            <Trash2 size={20} aria-hidden="true" />
            Eliminar préstamo
        </button>
    );

    return (
        <Card className="@max-4xl:rounded-none @max-4xl:border-0 @max-4xl:p-0">

            <h2 ref={encabezadoTabla} tabIndex={-1} className="mb-4 text-xl font-semibold @max-4xl:text-lg">
                Préstamos registrados
            </h2>

            <div className="hidden overflow-x-auto @4xl:block">

                <table className="w-full min-w-[720px] table-fixed text-left text-sm">

                    <thead className="bg-brand-secondary/10 lg:[clip-path:inset(0_round_var(--radius-lg)_var(--radius-lg)_0_0)]">

                        <tr className={`${separadores} xl:[&>th]:py-3`}>
                            <th scope="col" className="w-[21.25%] p-4 font-medium">Cliente</th>
                            <th scope="col" className="p-4 font-medium">Monto</th>
                            <th scope="col" className="p-4 font-medium">Interés anual</th>
                            <th scope="col" className="p-4 font-medium">Plazo</th>
                            <th scope="col" aria-label="Cuota estimada" className="p-4 font-medium">Cuota</th>
                            <th scope="col" className="p-4 font-medium">Total</th>
                            <th scope="col" className="w-28 p-4 font-medium xl:w-[9%] xl:pointer-coarse:w-28">Acciones</th>
                        </tr>

                    </thead>

                    <tbody>

                        {prestamos.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-6 py-10 text-center xl:h-[220px] xl:align-top"
                                >
                                    {estadoVacio}
                                </td>
                            </tr>
                        ) : (
                            registros.map(({ prestamo, monto, tasa, plazo, cuota, total }) => {

                                return (
                                    <tr
                                        key={prestamo.id}
                                        className={`border-b border-border-default ${separadores} max-xl:[&>td:not(:last-child)]:px-3 xl:[&>td]:py-2.5`}
                                    >

                                        <td className="p-4 wrap-anywhere">
                                            {prestamo.prestatario}
                                        </td>

                                        <td className="p-4">
                                            {monto}
                                        </td>

                                        <td className="p-4">
                                            {tasa}
                                        </td>

                                        <td className="p-4">
                                            {plazo}
                                        </td>

                                        <td className="p-4">
                                            {cuota}
                                        </td>

                                        <td className="p-4">
                                            {total}
                                        </td>

                                        <td className="px-2 py-4 xl:px-1">

                                            <div className="flex items-center justify-center gap-1.5">
                                                {accionesPrestamo(prestamo)}
                                            </div>

                                        </td>

                                    </tr>
                                );
                            })
                        )}

                    </tbody>

                </table>

            </div>

            <div className="@4xl:hidden">
                {registros.length === 0 ? (
                    <Card variante="compacta" className="text-center">
                        {estadoVacio}
                    </Card>
                ) : (
                    <ul className="space-y-4">
                        {registros.map(({ prestamo, monto, tasa, plazo, cuota, total }) => (
                            <li key={prestamo.id}>
                                <Card elemento="article" variante="compacta">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="min-w-0 font-semibold wrap-anywhere">
                                            {prestamo.prestatario}
                                        </h3>
                                        <div className="flex shrink-0 gap-1">
                                            {accionesPrestamo(prestamo)}
                                        </div>
                                    </div>
                                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                                        <div className="min-w-0">
                                            <dt className="text-sm text-text-secondary">Monto</dt>
                                            <dd className="mt-1 text-lg font-semibold wrap-anywhere">{monto}</dd>
                                        </div>
                                        <div className="min-w-0">
                                            <dt className="text-sm text-text-secondary">Total a cobrar</dt>
                                            <dd className="mt-1 text-lg font-semibold text-brand-secondary wrap-anywhere">{total}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm text-text-secondary">Interés anual</dt>
                                            <dd className="mt-1 text-lg font-semibold">{tasa}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm text-text-secondary">Plazo</dt>
                                            <dd className="mt-1 text-lg font-semibold">{plazo}</dd>
                                        </div>
                                        <div className="col-span-2 mt-1 border-t border-border-default pt-4">
                                            <dt className="text-sm text-text-secondary">Cuota mensual estimada</dt>
                                            <dd className="mt-1 text-lg font-semibold">{cuota}</dd>
                                        </div>
                                    </dl>
                                </Card>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <dialog
                ref={dialogo}
                data-confirmacion=""
                onPointerDown={evento => {
                    punteroExterior.current = evento.isPrimary && evento.button === 0 && estaEnBackdrop(evento)
                        ? evento.pointerId
                        : null;
                }}
                onPointerUp={evento => {
                    if (punteroExterior.current !== evento.pointerId || !estaEnBackdrop(evento)) {
                        punteroExterior.current = null;
                    }
                }}
                onPointerCancel={() => {
                    punteroExterior.current = null;
                }}
                onClick={evento => {
                    const clicExterior = punteroExterior.current !== null && estaEnBackdrop(evento);
                    punteroExterior.current = null;
                    if (clicExterior) cerrarConfirmacion();
                }}
                onCancel={evento => {
                    evento.preventDefault();
                    cerrarConfirmacion();
                }}
                aria-labelledby={idTitulo}
                aria-describedby={`${idDescripcion} ${idDatos} ${idAdvertencia}`}
                onClose={limpiarConfirmacion}
                className="@container fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[440px] overflow-y-auto rounded-xl border border-border-default bg-surface-default font-sans text-text-primary backdrop:bg-surface-inverse/40"
            >
                <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                        <h2 id={idTitulo} className="text-xl font-semibold">
                            Eliminar préstamo
                        </h2>
                        <IconButton
                            icono={X}
                            variante="marca"
                            aria-label="Cerrar confirmación"
                            onClick={cerrarConfirmacion}
                        />
                    </div>
                    <p id={idDescripcion} className="mt-5 text-sm text-text-secondary">
                        ¿Estás seguro de que deseas eliminar este préstamo?
                    </p>
                    {prestamoSeleccionado && (
                        <dl id={idDatos} className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg bg-brand-secondary/5 px-4 py-3 sm:grid-cols-2">
                            <div className="min-w-0">
                                <dt className="text-xs text-text-secondary">Cliente</dt>
                                <dd className="mt-1 font-medium wrap-anywhere">
                                    {prestamoSeleccionado.prestatario}
                                </dd>
                            </div>
                            <div className="min-w-0 border-l border-border-default pl-3 text-right">
                                <dt className="text-xs text-text-secondary">Monto</dt>
                                <dd className="whitespace-nowrap text-lg font-semibold sm:text-xl">
                                    {formatearMoneda(prestamoSeleccionado.montoCentavos)}
                                </dd>
                                <dt className="sr-only">Plazo</dt>
                                <dd className="text-xs text-text-secondary">
                                    {prestamoSeleccionado.meses} {prestamoSeleccionado.meses === 1 ? "mes" : "meses"}
                                </dd>
                            </div>
                        </dl>
                    )}
                    <p id={idAdvertencia} className="mt-5 flex items-center gap-2 text-sm text-feedback-error">
                        <CircleAlert size={16} aria-hidden="true" className="shrink-0" />
                        Esta acción no se puede deshacer.
                    </p>
                    {error && (
                        <p role="alert" className="mt-4 text-sm text-feedback-error">
                            {error}
                        </p>
                    )}
                </div>
                <div ref={accionesConfirmacion} className="flex flex-wrap justify-end gap-2 border-t border-border-default bg-brand-secondary/[0.035] px-6 py-4 @max-[20.75rem]:flex-col">
                    {accionesVerticales ? [eliminar, cancelar] : [cancelar, eliminar]}
                </div>
            </dialog>

        </Card>
    );
}
