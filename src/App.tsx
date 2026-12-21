import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { Layout } from "./components/layout/Layout";
import { Toast } from "./components/ui/Toast";
import type { AvisoToast } from "./components/ui/Toast";
import { TarjetasResumen } from "./features/prestamos/components/TarjetasResumen";
import { FormularioPrestamo } from "./features/prestamos/components/FormularioPrestamo";
import { TablaPrestamos } from "./features/prestamos/components/TablaPrestamos";

import { usePrestamos } from "./features/prestamos/hooks/usePrestamos";
import type { DatosPrestamo } from "./features/prestamos/tipos";

export function App() {

    const {
        prestamos,
        errorCarga,
        prestamoEnEdicion,
        prestamoEliminado,
        guardarPrestamo,
        borrarPrestamo,
        editarPrestamo,
        cancelarEdicion,
        capitalCentavos,
        totalCentavos
    } = usePrestamos();

    const [aviso, setAviso] = useState<AvisoToast | null>(null);
    const siguienteAviso = useRef(0);
    const campoNombre = useRef<HTMLInputElement>(null);
    const [solicitudFoco, setSolicitudFoco] = useState(0);

    useLayoutEffect(() => {
        if (solicitudFoco > 0) campoNombre.current?.focus();
    }, [solicitudFoco]);

    function mostrarAviso(titulo: string, mensaje: string) {
        setAviso({ id: ++siguienteAviso.current, titulo, mensaje });
    }

    const cerrarAviso = useCallback((id: number) => {
        setAviso(actual => actual?.id === id ? null : actual);
    }, []);

    function guardarYNotificar(datos: DatosPrestamo) {
        guardarPrestamo(datos);
        setSolicitudFoco(solicitud => solicitud + 1);
        if (prestamoEnEdicion) {
            mostrarAviso("Préstamo actualizado", "Los cambios se guardaron correctamente.");
        } else {
            mostrarAviso("Préstamo registrado", "El préstamo se guardó correctamente.");
        }
    }

    function cancelarYEnfocar() {
        cancelarEdicion();
        setSolicitudFoco(solicitud => solicitud + 1);
    }

    function eliminarYNotificar(id: string) {
        borrarPrestamo(id);
        mostrarAviso("Préstamo eliminado", "El préstamo se eliminó correctamente.");
    }

    return (
        <Layout>

            <header>
                <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
                    Préstamos
                </h1>

                <p className="mt-1 text-sm text-text-secondary">
                    Administra y consulta tus préstamos.
                </p>
            </header>

            {prestamos === null ? (

                <p className="mt-6" role="status">
                    {errorCarga || "Cargando préstamos..."}
                </p>

            ) : (
                <>
                    {errorCarga && <p className="mt-6" role="status">{errorCarga}</p>}

                    <div className="mt-6">
                        <TarjetasResumen
                            capitalCentavos={capitalCentavos}
                            cantidadPrestamos={prestamos.length}
                            totalCentavos={totalCentavos}
                        />
                    </div>

                    <div className="mt-6 @container">
                        <div className="grid gap-6 max-xl:@4xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-4 xl:grid-cols-2">
                            <FormularioPrestamo
                                prestamoEnEdicion={prestamoEnEdicion}
                                prestamoEliminado={prestamoEliminado}
                                campoNombre={campoNombre}
                                onGuardar={guardarYNotificar}
                                onCancelar={cancelarYEnfocar}
                            />
                        </div>
                    </div>

                    <div className="mt-6 @container">
                        <TablaPrestamos
                            prestamos={prestamos}
                            onEditar={editarPrestamo}
                            onEliminar={eliminarYNotificar}
                        />
                    </div>
                </>
            )}

            <Toast aviso={aviso} onCerrar={cerrarAviso} />

        </Layout>
    );
}
