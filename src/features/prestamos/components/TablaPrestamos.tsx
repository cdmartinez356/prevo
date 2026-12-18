import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import type { Prestamo } from "../tipos";
import { calcularPrestamo } from "../calculos";

interface TablaPrestamosProps {
    prestamos: Prestamo[];
    onEditar: (id: string) => void;
    onEliminar: (id: string) => void;
}

const formatoMoneda = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

export function TablaPrestamos({
    prestamos,
    onEditar,
    onEliminar
}: TablaPrestamosProps) {

    const [error, setError] = useState("");

    function confirmarEliminacion(prestamo: Prestamo) {

        const confirmar = window.confirm(
            `¿Deseas eliminar el préstamo de ${prestamo.prestatario}?`
        );

        if (!confirmar) return;

        try {
            onEliminar(prestamo.id);
            setError("");
        } catch {
            setError("No se pudo eliminar el préstamo.");
        }
    }

    return (
        <section className="rounded-xl border border-border-default p-6">

            <h2 className="mb-4 text-xl font-semibold">
                Préstamos registrados
            </h2>

            {error && (
                <p role="alert" className="mb-4 text-sm text-red-700">
                    {error}
                </p>
            )}

            <div className="overflow-x-auto">

                <table className="w-full min-w-[720px] text-left text-sm">

                    <thead className="bg-brand-secondary/10">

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
                                            {formatoMoneda.format(prestamo.montoCentavos / 100)}
                                        </td>

                                        <td className="p-4">
                                            {prestamo.tasaAnualCentesimas / 100}%
                                        </td>

                                        <td className="p-4">
                                            {prestamo.meses} meses
                                        </td>

                                        <td className="p-4">
                                            {formatoMoneda.format(resultado.cuotaCentavos / 100)}
                                        </td>

                                        <td className="p-4">
                                            {formatoMoneda.format(resultado.totalCentavos / 100)}
                                        </td>

                                        <td className="p-4">

                                            <div className="flex items-center gap-2">

                                                <button
                                                    type="button"
                                                    aria-label={`Editar préstamo de ${prestamo.prestatario}`}
                                                    onClick={() => onEditar(prestamo.id)}
                                                    className="cursor-pointer rounded-md p-2 text-brand-secondary hover:bg-brand-secondary/10"
                                                >
                                                    <Pencil size={18} aria-hidden="true" />
                                                </button>

                                                <button
                                                    type="button"
                                                    aria-label={`Eliminar préstamo de ${prestamo.prestatario}`}
                                                    onClick={() => confirmarEliminacion(prestamo)}
                                                    className="cursor-pointer rounded-md p-2 text-text-secondary hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <Trash2 size={18} aria-hidden="true" />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>
                                );
                            })
                        )}

                    </tbody>

                </table>

            </div>

        </section>
    );
}