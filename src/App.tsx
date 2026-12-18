import { useState, useEffect } from "react";

import { Layout } from "./components/layout/Layout";
import { TarjetasResumen } from "./features/prestamos/components/TarjetasResumen";
import { FormularioPrestamo } from "./features/prestamos/components/FormularioPrestamo";
import { TablaPrestamos } from "./features/prestamos/components/TablaPrestamos";

import {
    cargarPrestamos,
    crearPrestamo,
    actualizarPrestamo,
    eliminarPrestamo
} from "./features/prestamos/almacenamiento";

import { calcularPrestamo } from "./features/prestamos/calculos";

import type {
    Prestamo,
    DatosPrestamo
} from "./features/prestamos/tipos";

export function App() {

    const [prestamos, setPrestamos] = useState<Prestamo[] | null>(null);
    const [errorCarga, setErrorCarga] = useState("");
    const [idEnEdicion, setIdEnEdicion] = useState<string | null>(null);

    useEffect(() => {
        try {
            setPrestamos(cargarPrestamos());
        } catch {
            setErrorCarga("No se pudieron recuperar los préstamos almacenados.");
        }
    }, []);

    const prestamoEnEdicion = prestamos?.find(
        prestamo => prestamo.id === idEnEdicion
    ) ?? null;

    function guardarPrestamo(datos: DatosPrestamo): void {

        if (idEnEdicion !== null) {
            setPrestamos(actualizarPrestamo(idEnEdicion, datos));
            setIdEnEdicion(null);
        } else {
            setPrestamos(crearPrestamo(datos));
        }

    }

    function borrarPrestamo(id: string): void {

        setPrestamos(eliminarPrestamo(id));

        if (idEnEdicion === id) {
            setIdEnEdicion(null);
        }

    }

    const capitalCentavos = prestamos?.reduce(
        (total, prestamo) => total + prestamo.montoCentavos,
        0
    ) ?? 0;

    const totalCentavos = prestamos?.reduce(
        (total, prestamo) => total + calcularPrestamo(prestamo).totalCentavos,
        0
    ) ?? 0;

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
                            onCancelar={() => setIdEnEdicion(null)}
                        />
                    </div>

                    <div className="mt-6">
                        <TablaPrestamos
                            prestamos={prestamos}
                            onEditar={setIdEnEdicion}
                            onEliminar={borrarPrestamo}
                        />
                    </div>
                </>
            )}

        </Layout>
    );
}