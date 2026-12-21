import isotipoPrevo from "../../../assets/branding/isotipo-prevo.svg";
import { Card } from "../../../components/ui/Card";
import { formatearMoneda } from "../formato";

interface TarjetasResumenProps {
    capitalCentavos: number;
    cantidadPrestamos: number;
    totalCentavos: number;
}

export function TarjetasResumen({
    capitalCentavos,
    cantidadPrestamos,
    totalCentavos
}: TarjetasResumenProps) {
    const importeCapital = formatearMoneda(capitalCentavos);

    return (
        <section
            aria-label="Resumen de préstamos"
            className="grid gap-3 md:grid-cols-2 md:gap-4"
        >

            {/* Capital prestado */}
            <article className="tarjeta-capital @container relative grid min-h-32 grid-cols-[minmax(0,max-content)_minmax(0,1fr)] grid-rows-[auto_1fr] overflow-hidden rounded-xl bg-surface-highlight md:min-h-[200px]">

                <div className="espacio-isotipo pointer-events-none absolute col-start-2 col-end-3 row-start-1 row-end-3" aria-hidden="true">
                    <img
                        src={isotipoPrevo}
                        alt=""
                        className="isotipo-capital absolute max-w-none opacity-15"
                    />
                </div>

                <div className="relative z-10 col-start-1 row-start-1 min-w-0">
                    <h2 className="text-base font-medium text-brand-secondary">
                        Capital prestado
                    </h2>

                    <p
                        className="mt-2 text-[2rem]/9 font-bold whitespace-nowrap text-text-primary md:text-4xl"
                        data-importe-extenso={importeCapital.length >= 14 ? "" : undefined}
                    >
                        {importeCapital}
                    </p>
                </div>

            </article>

            <div className="flex min-w-0 flex-wrap gap-3 md:grid md:grid-cols-1 md:gap-4">

                {/* Préstamos registrados */}
                <Card elemento="article" variante="compacta" className="max-md:grid max-md:min-w-min max-md:flex-1 max-md:grid-rows-[1fr_auto]">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Préstamos registrados
                    </h2>

                    <p className="mt-1 text-2xl font-semibold text-text-primary">
                        {cantidadPrestamos}
                    </p>
                </Card>

                {/* Total a cobrar */}
                <Card elemento="article" variante="compacta" className="max-md:grid max-md:min-w-min max-md:flex-1 max-md:grid-rows-[1fr_auto]">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Total a cobrar
                    </h2>

                    <p className="mt-1 text-2xl font-semibold whitespace-nowrap text-text-primary">
                        {formatearMoneda(totalCentavos)}
                    </p>
                </Card>

            </div>
        </section>
    );
}
