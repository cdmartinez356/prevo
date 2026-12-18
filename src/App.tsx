import { Layout } from "./components/layout/Layout";
import { TarjetasResumen } from "./features/prestamos/components/TarjetasResumen";
import { FormularioPrestamo } from "./features/prestamos/components/FormularioPrestamo";
import { TablaPrestamos } from "./features/prestamos/components/TablaPrestamos";

import { usePrestamos } from "./features/prestamos/hooks/usePrestamos";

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
                            onGuardar={guardarPrestamo}
                            onCancelar={cancelarEdicion}
                        />
                    </div>

                    <div className="mt-6">
                        <TablaPrestamos
                            prestamos={prestamos}
                            onEditar={editarPrestamo}
                            onEliminar={borrarPrestamo}
                        />
                    </div>
                </>
            )}

        </Layout>
    );
}