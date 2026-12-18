import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { procesarEntradaPrestamo } from "../validaciones";
import { calcularPrestamo } from "../calculos";
import type { DatosPrestamo, Prestamo } from "../tipos";
import { ResumenPrestamo } from "./ResumenPrestamo";

interface FormularioPrestamoProps {
    prestamoEnEdicion: Prestamo | null;
    onGuardar: (datos: DatosPrestamo) => void;
    onCancelar: () => void;
}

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
            <Card>

                <h2 className="mb-3 text-xl font-semibold">
                    {editando ? "Editar préstamo" : "Nuevo préstamo"}
                </h2>

                <form
                    className="space-y-4"
                    onSubmit={manejarEnvio}
                    onChange={() => setError("")}
                    autoComplete="off"
                >

                    <Input
                        id="prestatario"
                        etiqueta="Nombre del cliente"
                        type="text"
                        placeholder="Ej. María López"
                        value={prestatario}
                        autoFocus={editando}
                        onChange={(evento) => setPrestatario(evento.target.value)}
                    />

                    <div className="grid gap-4 sm:grid-cols-3">

                        <Input
                            id="monto"
                            etiqueta="Monto"
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            prefijo="$"
                            sufijo="USD"
                            value={monto}
                            onChange={(evento) => setMonto(evento.target.value)}
                        />

                        <Input
                            id="tasaAnual"
                            etiqueta="Interés anual"
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            sufijo="%"
                            value={tasaAnual}
                            onChange={(evento) => setTasaAnual(evento.target.value)}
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
                            value={meses}
                            onChange={(evento) => setMeses(evento.target.value)}
                        />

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

            </Card>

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
