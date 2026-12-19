import { useCallback, useRef, useState } from "react";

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
        guardarPrestamo,
        borrarPrestamo,
        editarPrestamo,
        cancelarEdicion,
        capitalCentavos,
        totalCentavos
    } = usePrestamos();

    const [aviso, setAviso] = useState<AvisoToast | null>(null);
    const siguienteAviso = useRef(0);

    function mostrarAviso(mensaje: string) {
        setAviso({ id: ++siguienteAviso.current, mensaje });
    }

    const cerrarAviso = useCallback((id: number) => {
        setAviso(actual => actual?.id === id ? null : actual);
    }, []);

    function guardarYNotificar(datos: DatosPrestamo) {
        guardarPrestamo(datos);
        mostrarAviso(prestamoEnEdicion
            ? "Préstamo actualizado correctamente."
            : "Préstamo registrado correctamente.");
    }

    function eliminarYNotificar(id: string) {
        borrarPrestamo(id);
        mostrarAviso("Préstamo eliminado correctamente.");
    }

    return (
        <Layout>

            <header>
                <h1 className="text-3xl font-bold text-text-primary">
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
                    <div className="mt-6">
                        <TarjetasResumen
                            capitalCentavos={capitalCentavos}
                            cantidadPrestamos={prestamos.length}
                            totalCentavos={totalCentavos}
                        />
                    </div>

                    <div className="mt-6 grid gap-4 lg:grid-cols-2">
                        <FormularioPrestamo
                            key={prestamoEnEdicion ? `edicion:${prestamoEnEdicion.id}` : "nuevo"}
                            prestamoEnEdicion={prestamoEnEdicion}
                            onGuardar={guardarYNotificar}
                            onCancelar={cancelarEdicion}
                        />
                    </div>

                    <div className="mt-6">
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
