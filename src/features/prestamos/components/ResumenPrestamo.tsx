import { Card } from "../../../components/ui/Card";
import type { ResultadoPrestamo } from "../tipos";
import { formatearMoneda } from "../formato";

interface ResumenPrestamoProps {
    capitalCentavos: number;
    resultado: ResultadoPrestamo | null;
}

export function ResumenPrestamo({
    capitalCentavos,
    resultado
}: ResumenPrestamoProps) {

    const totalCentavos = resultado?.totalCentavos ?? 0;
    const cuotaCentavos = resultado?.cuotaCentavos ?? 0;
    const interesCentavos = totalCentavos - capitalCentavos;
    const cuotasConCentavo = resultado?.mesesConCentavoExtra ?? 0;

    return (
        <Card>

            <h2 className="mb-4 text-xl font-semibold">
                Resumen del préstamo
            </h2>

            <p className="text-sm text-text-secondary">
                Cuota mensual estimada
            </p>

            <p className="mt-1 text-4xl font-semibold text-brand-secondary">
                {formatearMoneda(cuotaCentavos)}
            </p>

            <div className="mt-2 min-h-4 text-xs text-text-secondary">
                {cuotasConCentavo > 0 && (
                    <p>{cuotasConCentavo} {cuotasConCentavo === 1 ? "cuota incluye" : "cuotas incluyen"} $0.01 adicional.</p>
                )}
            </div>

            <div className="my-4 border-t border-border-default" />

            <div className="space-y-2 text-sm">

                <div className="flex justify-between">
                    <span className="text-text-secondary">Capital</span>
                    <span>{formatearMoneda(capitalCentavos)}</span>
                </div>

                <div className="flex justify-between">
                    <span className="text-text-secondary">Interés generado</span>
                    <span>{formatearMoneda(interesCentavos)}</span>
                </div>

            </div>

            <div className="my-4 border-t border-border-default" />

            <div className="flex justify-between font-semibold">
                <span>Total a cobrar</span>
                <span>{formatearMoneda(totalCentavos)}</span>
            </div>

        </Card>
    );
}
