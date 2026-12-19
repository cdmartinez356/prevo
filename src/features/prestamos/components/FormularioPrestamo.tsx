import { useState } from "react";
import type { FormEvent, Ref } from "react";
import { Check, Plus } from "lucide-react";

import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { procesarEntradaPrestamo } from "../validaciones";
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

export function FormularioPrestamo({
    prestamoEnEdicion,
    prestamoEliminado,
    campoNombre,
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
    function obtenerMensajeError(campo: CampoPrestamo) {
        return errorCampo?.campo === campo ? errorCampo.error : undefined;
    }

    function manejarEnvio(evento: FormEvent<HTMLFormElement>) {

        evento.preventDefault();
        if (prestamoEliminado) return;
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
            <Card className="@container max-md:p-4">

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
                        ref={campoNombre}
                        id="prestatario"
                        etiqueta="Nombre del cliente"
                        type="text"
                        placeholder="Ej. María López"
                        value={prestatario}
                        autoFocus={editando}
                        onChange={(evento) => setPrestatario(evento.target.value)}
                        mensajeError={obtenerMensajeError("prestatario")}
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
                                value={monto}
                                onChange={(evento) => setMonto(evento.target.value)}
                                mensajeError={obtenerMensajeError("monto")}
                            />
                        </div>

                        <Input
                            id="tasaAnual"
                            etiqueta="Interés anual"
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            sufijo="%"
                            value={tasaAnual}
                            onChange={(evento) => setTasaAnual(evento.target.value)}
                            mensajeError={obtenerMensajeError("tasaAnual")}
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
                            mensajeError={obtenerMensajeError("meses")}
                        />

                    </div>

                    <div className="flex gap-3">

                        {editando && (
                            <button
                                type="button"
                                onClick={onCancelar}
                                className="cursor-pointer rounded-lg border border-border-default px-4 py-3 text-sm enabled:hover:bg-brand-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                        )}

                        <button
                            type="submit"
                            aria-disabled={prestamoEliminado || undefined}
                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-primary py-3 text-sm font-medium enabled:hover:bg-brand-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-default disabled:opacity-50"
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
