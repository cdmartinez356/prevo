import { useId, useLayoutEffect, useRef, useState } from "react";
import { CircleAlert, ClipboardList, Pencil, Trash2, X } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { IconButton } from "../../../components/ui/IconButton";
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

export function TablaPrestamos({
    prestamos,
    onEditar,
    onEliminar
}: TablaPrestamosProps) {

    const [prestamoSeleccionado, setPrestamoSeleccionado] = useState<Prestamo | null>(null);
    const [error, setError] = useState("");
    const dialogo = useRef<HTMLDialogElement>(null);
    const botonCancelar = useRef<HTMLButtonElement>(null);
    const botonOrigen = useRef<HTMLButtonElement | null>(null);
    const encabezadoTabla = useRef<HTMLHeadingElement>(null);
    const idTitulo = useId();
    const idDescripcion = useId();
    const idDatos = useId();
    const idAdvertencia = useId();

    useLayoutEffect(() => {
        if (prestamoSeleccionado) {
            dialogo.current?.showModal();
            botonCancelar.current?.focus();
            return;
        }

        const origen = botonOrigen.current;
        if (origen) {
            const destino = origen.isConnected ? origen : encabezadoTabla.current;
            destino?.focus();
            botonOrigen.current = null;
        }
    }, [prestamoSeleccionado]);

    function solicitarEliminacion(prestamo: Prestamo, origen: HTMLButtonElement) {
        botonOrigen.current = origen;
        setPrestamoSeleccionado(prestamo);
    }

    function cerrarConfirmacion() {
        dialogo.current?.close();
    }

    function limpiarConfirmacion() {
        setPrestamoSeleccionado(null);
        setError("");
    }

    function confirmarEliminacion() {
        if (!prestamoSeleccionado) return;

        try {
            onEliminar(prestamoSeleccionado.id);
            cerrarConfirmacion();
        } catch {
            setError("No se pudo eliminar el préstamo. Inténtalo nuevamente.");
        }
    }

    return (
        <Card>

            <h2 ref={encabezadoTabla} tabIndex={-1} className="mb-4 text-xl font-semibold">
                Préstamos registrados
            </h2>

            <div className="overflow-x-auto">

                <table className="w-full min-w-[720px] text-left text-sm xl:table-fixed">

                    <thead className="bg-brand-secondary/10 lg:[clip-path:inset(0_round_var(--radius-lg)_var(--radius-lg)_0_0)]">

                        <tr className={`${separadores} xl:[&>th]:py-3`}>
                            <th scope="col" className="p-4 font-medium xl:w-[21.25%]">Cliente</th>
                            <th scope="col" className="p-4 font-medium">Monto</th>
                            <th scope="col" className="p-4 font-medium">Interés anual</th>
                            <th scope="col" className="p-4 font-medium">Plazo</th>
                            <th scope="col" aria-label="Cuota estimada" className="p-4 font-medium">Cuota</th>
                            <th scope="col" className="p-4 font-medium">Total</th>
                            <th scope="col" className="p-4 font-medium xl:w-[9%]">Acciones</th>
                        </tr>

                    </thead>

                    <tbody>

                        {prestamos.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-6 py-10 text-center xl:h-[220px] xl:align-top"
                                >
                                    <div className="mx-auto grid size-14 place-items-center rounded-full bg-brand-secondary/10 text-brand-secondary">
                                        <ClipboardList size={22} aria-hidden="true" />
                                    </div>
                                    <p className="mt-2 text-base font-medium text-text-primary">
                                        No hay préstamos registrados
                                    </p>
                                    <p className="mt-2 text-text-secondary">
                                        Registra tu primer préstamo para comenzar.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            prestamos.map((prestamo) => {

                                const resultado = calcularPrestamo(prestamo);

                                return (
                                    <tr
                                        key={prestamo.id}
                                        className={`border-b border-border-default ${separadores} xl:[&>td]:py-2.5`}
                                    >

                                        <td className="p-4 [overflow-wrap:anywhere]">
                                            {prestamo.prestatario}
                                        </td>

                                        <td className="p-4">
                                            {formatearMoneda(prestamo.montoCentavos)}
                                        </td>

                                        <td className="p-4">
                                            {prestamo.tasaAnualCentesimas / 100}%
                                        </td>

                                        <td className="p-4">
                                            {prestamo.meses} meses
                                        </td>

                                        <td className="p-4">
                                            {formatearMoneda(resultado.cuotaCentavos)}
                                        </td>

                                        <td className="p-4">
                                            {formatearMoneda(resultado.totalCentavos)}
                                        </td>

                                        <td className="p-4 xl:px-1">

                                            <div className="flex items-center gap-2 xl:justify-center xl:gap-1.5">

                                                <IconButton
                                                    icono={Pencil}
                                                    variante="marca"
                                                    aria-label={`Editar préstamo de ${prestamo.prestatario}`}
                                                    onClick={() => onEditar(prestamo.id)}
                                                />

                                                <IconButton
                                                    icono={Trash2}
                                                    variante="destructiva"
                                                    aria-label={`Eliminar préstamo de ${prestamo.prestatario}`}
                                                    onClick={(evento) => solicitarEliminacion(prestamo, evento.currentTarget)}
                                                />

                                            </div>

                                        </td>

                                    </tr>
                                );
                            })
                        )}

                    </tbody>

                </table>

            </div>

            <dialog
                ref={dialogo}
                aria-labelledby={idTitulo}
                aria-describedby={`${idDescripcion} ${idDatos} ${idAdvertencia}`}
                onClose={limpiarConfirmacion}
                className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-[440px] overflow-y-auto rounded-xl border border-border-default bg-surface-default font-sans text-text-primary backdrop:bg-surface-inverse/40"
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
                        <dl id={idDatos} className="mt-5 grid grid-cols-2 items-center gap-3 rounded-lg bg-brand-secondary/5 px-4 py-3">
                            <div className="min-w-0">
                                <dt className="text-xs text-text-secondary">Cliente</dt>
                                <dd className="mt-1 font-medium [overflow-wrap:anywhere]">
                                    {prestamoSeleccionado.prestatario}
                                </dd>
                            </div>
                            <div className="min-w-0 border-l border-border-default pl-3 text-right">
                                <dt className="text-xs text-text-secondary">Monto</dt>
                                <dd className="text-xl font-semibold [overflow-wrap:anywhere]">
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
                <div className="flex flex-wrap justify-end gap-2 border-t border-border-default bg-brand-secondary/[0.035] px-6 py-4">
                    <button
                        ref={botonCancelar}
                        type="button"
                        onClick={cerrarConfirmacion}
                        className="cursor-pointer rounded-lg border border-border-default bg-surface-default px-4 py-3 text-sm font-medium enabled:hover:bg-brand-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={confirmarEliminacion}
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-feedback-error/10 px-4 py-3 text-sm font-medium text-feedback-error enabled:hover:bg-feedback-error/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-feedback-error disabled:cursor-default disabled:opacity-50"
                    >
                        <Trash2 size={20} aria-hidden="true" />
                        Eliminar préstamo
                    </button>
                </div>
            </dialog>

        </Card>
    );
}
