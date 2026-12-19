import { useId, useLayoutEffect, useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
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

                <table className="w-full min-w-[720px] text-left text-sm">

                    <thead className="bg-brand-secondary/10 lg:[clip-path:inset(0_round_var(--radius-lg)_var(--radius-lg)_0_0)]">

                        <tr>
                            <th scope="col" className="p-4 font-medium">Cliente</th>
                            <th scope="col" className="p-4 font-medium">Monto</th>
                            <th scope="col" className="p-4 font-medium">Interés anual</th>
                            <th scope="col" className="p-4 font-medium">Plazo</th>
                            <th scope="col" className="p-4 font-medium">Cuota estimada</th>
                            <th scope="col" className="p-4 font-medium">Total</th>
                            <th scope="col" className="p-4 font-medium">Acciones</th>
                        </tr>

                    </thead>

                    <tbody>

                        {prestamos.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="p-8 text-center text-text-secondary"
                                >
                                    Todavía no hay préstamos registrados.
                                </td>
                            </tr>
                        ) : (
                            prestamos.map((prestamo) => {

                                const resultado = calcularPrestamo(prestamo);

                                return (
                                    <tr
                                        key={prestamo.id}
                                        className="border-b border-border-default"
                                    >

                                        <td className="p-4">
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

                                        <td className="p-4">

                                            <div className="flex items-center gap-2">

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
                aria-describedby={idDescripcion}
                onClose={limpiarConfirmacion}
                className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-xl border border-border-default bg-surface-default p-6 font-sans text-text-primary backdrop:bg-surface-inverse/45"
            >
                <h2 id={idTitulo} className="text-xl font-semibold">
                    Eliminar préstamo
                </h2>
                <p id={idDescripcion} className="mt-2 text-sm text-text-secondary">
                    {prestamoSeleccionado && (
                        <>
                            ¿Deseas eliminar el préstamo de{" "}
                            <strong className="font-semibold text-text-primary">
                                {prestamoSeleccionado.prestatario}
                            </strong>
                            {" "}por {formatearMoneda(prestamoSeleccionado.montoCentavos)},{" "}
                            a {prestamoSeleccionado.meses} {prestamoSeleccionado.meses === 1 ? "mes" : "meses"}?
                            {" "}Esta acción es permanente.
                        </>
                    )}
                </p>
                {error && (
                    <p role="alert" className="mt-4 text-sm text-feedback-error">
                        {error}
                    </p>
                )}
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                    <button
                        ref={botonCancelar}
                        type="button"
                        onClick={cerrarConfirmacion}
                        className="cursor-pointer rounded-lg border border-border-default px-4 py-3 text-sm font-medium enabled:hover:bg-brand-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={confirmarEliminacion}
                        className="cursor-pointer rounded-lg bg-feedback-error px-4 py-3 text-sm font-medium text-text-inverse enabled:hover:bg-feedback-error/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-feedback-error disabled:cursor-default disabled:opacity-50"
                    >
                        Eliminar
                    </button>
                </div>
            </dialog>

        </Card>
    );
}
