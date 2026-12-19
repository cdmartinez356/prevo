import { useState, useEffect } from "react";

import {
    cargarPrestamos,
    escucharCambiosPrestamos,
    crearPrestamo,
    actualizarPrestamo,
    eliminarPrestamo
} from "../almacenamiento";

import { calcularPrestamo } from "../calculos";

import type {
    Prestamo,
    DatosPrestamo
} from "../tipos";

export function usePrestamos() {

    const [prestamos, setPrestamos] = useState<Prestamo[] | null>(null);
    const [errorCarga, setErrorCarga] = useState("");
    const [prestamoEnEdicion, setPrestamoEnEdicion] = useState<Prestamo | null>(null);

    useEffect(() => {
        function actualizarPrestamos() {
            try {
                setPrestamos(cargarPrestamos());
                setErrorCarga("");
            } catch {
                setErrorCarga("No se pudieron recuperar los préstamos almacenados.");
            }
        }

        const dejarDeEscuchar = escucharCambiosPrestamos(actualizarPrestamos);
        actualizarPrestamos();
        return dejarDeEscuchar;
    }, []);

    const prestamoEliminado = prestamoEnEdicion !== null &&
        prestamos !== null && !prestamos.some(prestamo => prestamo.id === prestamoEnEdicion.id);

    function guardarPrestamo(datos: DatosPrestamo): void {

        if (prestamoEnEdicion !== null) {
            setPrestamos(actualizarPrestamo(prestamoEnEdicion.id, datos));
            setPrestamoEnEdicion(null);
        } else {
            setPrestamos(crearPrestamo(datos));
        }
        setErrorCarga("");

    }

    function borrarPrestamo(id: string): void {

        setPrestamos(eliminarPrestamo(id));

        setErrorCarga("");
        if (prestamoEnEdicion?.id === id) {
            setPrestamoEnEdicion(null);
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

    function editarPrestamo(id: string): void {
        const prestamo = prestamos?.find(prestamo => prestamo.id === id);
        if (prestamo) setPrestamoEnEdicion(prestamo);
    }

    function cancelarEdicion(): void {
        setPrestamoEnEdicion(null);
    }

    return {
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
    };
}
