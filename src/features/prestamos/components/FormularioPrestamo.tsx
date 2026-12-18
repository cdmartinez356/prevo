import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Save } from "lucide-react";

import { procesarEntradaPrestamo } from "../validaciones";
import { calcularPrestamo } from "../calculos";
import type { DatosPrestamo, Prestamo } from "../tipos";
import { ResumenPrestamo } from "./ResumenPrestamo";

interface FormularioPrestamoProps {
    prestamoEnEdicion: Prestamo | null;
    onGuardar: (datos: DatosPrestamo) => void;
    onCancelar: () => void;
}

const estiloInput =
    "w-full rounded-lg border border-border-default px-3 py-3 text-sm outline-none focus:border-brand-secondary";

export function FormularioPrestamo({
    prestamoEnEdicion,
    onGuardar,
    onCancelar
}: FormularioPrestamoProps) {

    const editando = prestamoEnEdicion !== null;

    const [prestatario, setPrestatario] = useState(
        prestamoEnEdicion?.prestatario ?? ""
    );

    const [monto, setMonto] = useState(
        prestamoEnEdicion
            ? (prestamoEnEdicion.montoCentavos / 100).toFixed(2)
            : ""
    );

    const [tasaAnual, setTasaAnual] = useState(
        prestamoEnEdicion
            ? (prestamoEnEdicion.tasaAnualCentesimas / 100).toFixed(2)
            : ""
    );

    const [meses, setMeses] = useState(
        prestamoEnEdicion ? String(prestamoEnEdicion.meses) : ""
    );

    const [error, setError] = useState("");

    const validacion = procesarEntradaPrestamo(
        prestatario,
        monto,
        tasaAnual,
        meses
    );

    const resultado = validacion.valido
        ? calcularPrestamo(validacion.prestamo)
        : null;

    function manejarEnvio(evento: FormEvent<HTMLFormElement>) {

        evento.preventDefault();

        if (!validacion.valido) {
            setError(validacion.error);
            return;
        }

        try {
            onGuardar(validacion.prestamo);

            setPrestatario("");
            setMonto("");
            setTasaAnual("");
            setMeses("");
            setError("");

        } catch {
            setError("No se pudo guardar el préstamo. Inténtalo nuevamente.");
        }

    }

    return (
        <>
            <section className="rounded-xl border border-border-default p-6">

                <h2 className="mb-4 text-xl font-semibold">
                    {editando ? "Editar préstamo" : "Nuevo préstamo"}
                </h2>

                <form
                    className="space-y-4"
                    onSubmit={manejarEnvio}
                    onChange={() => setError("")}
                    autoComplete="off"
                >

                    <div>
                        <label htmlFor="prestatario" className="mb-2 block text-sm">
                            Nombre del cliente
                        </label>

                        <input
                            id="prestatario"
                            type="text"
                            placeholder="Ej. María López"
                            className={estiloInput}
                            value={prestatario}
                            autoFocus={editando}
                            onChange={(evento) => setPrestatario(evento.target.value)}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">

                        <div>
                            <label htmlFor="monto" className="mb-2 block text-sm">
                                Monto
                            </label>

                            <input
                                id="monto"
                                type="text"
                                inputMode="decimal"
                                placeholder="$ 0.00"
                                className={estiloInput}
                                value={monto}
                                onChange={(evento) => setMonto(evento.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="tasaAnual" className="mb-2 block text-sm">
                                Interés anual
                            </label>

                            <input
                                id="tasaAnual"
                                type="text"
                                inputMode="decimal"
                                placeholder="0.00"
                                className={estiloInput}
                                value={tasaAnual}
                                onChange={(evento) => setTasaAnual(evento.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="meses" className="mb-2 block text-sm">
                                Plazo
                            </label>

                            <input
                                id="meses"
                                type="text"
                                inputMode="numeric"
                                placeholder="12"
                                className={estiloInput}
                                value={meses}
                                onChange={(evento) => setMeses(evento.target.value)}
                            />
                        </div>

                    </div>

                    <div className="flex gap-3">

                        <button
                            type="submit"
                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-primary py-3 text-sm font-medium hover:bg-brand-primary/80"
                        >
                            {editando
                                ? <Save size={20} aria-hidden="true" />
                                : <Plus size={20} aria-hidden="true" />
                            }

                            {editando ? "Guardar cambios" : "Nuevo préstamo"}
                        </button>

                        {editando && (
                            <button
                                type="button"
                                onClick={onCancelar}
                                className="cursor-pointer rounded-lg border border-border-default px-4 py-3 text-sm"
                            >
                                Cancelar
                            </button>
                        )}

                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-700">
                            {error}
                        </p>
                    )}

                </form>

            </section>

            <ResumenPrestamo
                capitalCentavos={
                    validacion.valido
                        ? validacion.prestamo.montoCentavos
                        : 0
                }
                resultado={resultado}
            />
        </>
    );
}