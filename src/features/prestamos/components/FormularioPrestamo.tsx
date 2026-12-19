import { useId, useState } from "react";
import type { FormEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { procesarEntradaPrestamo } from "../validaciones";
import { calcularPrestamo } from "../calculos";
import type { CampoPrestamo, DatosPrestamo, Prestamo } from "../tipos";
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

    const [campoConError, setCampoConError] = useState<CampoPrestamo | null>(null);
    const [errorGuardado, setErrorGuardado] = useState("");
    const idError = useId();

    const validacion = procesarEntradaPrestamo(
        prestatario,
        monto,
        tasaAnual,
        meses
    );

    const resultado = validacion.valido
        ? calcularPrestamo(validacion.prestamo)
        : null;

    const errorCampo = validacion.valido
        ? undefined
        : validacion.errores.find(({ campo }) => campo === campoConError);
    const error = errorCampo?.error ?? errorGuardado;

    function atributosDeError(campo: CampoPrestamo) {
        return errorCampo?.campo === campo
            ? { "aria-invalid": true, "aria-describedby": idError }
            : {};
    }

    function manejarEnvio(evento: FormEvent<HTMLFormElement>) {

        evento.preventDefault();
        setErrorGuardado("");

        if (!validacion.valido) {
            setCampoConError(validacion.campo);
            return;
        }

        try {
            onGuardar(validacion.prestamo);

            setPrestatario("");
            setMonto("");
            setTasaAnual("");
            setMeses("");
            setCampoConError(null);

        } catch {
            setErrorGuardado("No se pudo guardar el préstamo. Inténtalo nuevamente.");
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
                    onChange={() => setErrorGuardado("")}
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
                        {...atributosDeError("prestatario")}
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
                            {...atributosDeError("monto")}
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
                            {...atributosDeError("tasaAnual")}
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
                            {...atributosDeError("meses")}
                        />

                    </div>

                    <div className="flex gap-3">

                        <button
                            type="submit"
                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-primary py-3 text-sm font-medium enabled:hover:bg-brand-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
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
                                className="cursor-pointer rounded-lg border border-border-default px-4 py-3 text-sm enabled:hover:bg-brand-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                        )}

                    </div>

                    {error && (
                        <p id={idError} role="alert" className="text-sm text-feedback-error">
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
