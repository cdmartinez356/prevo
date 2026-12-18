import { useState, useEffect } from "react";

import {
    cargarPrestamos,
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

    function editarPrestamo(id: string): void {
        setIdEnEdicion(id);
    }

    function cancelarEdicion(): void {
        setIdEnEdicion(null);
    }

    return {
        prestamos,
        errorCarga,
        prestamoEnEdicion,
        guardarPrestamo,
        borrarPrestamo,
        editarPrestamo,
        cancelarEdicion,
        capitalCentavos,
        totalCentavos
    };
}
