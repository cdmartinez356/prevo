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
    return (
        <section
            aria-label="Resumen de préstamos"
            className="grid gap-3 md:grid-cols-2 md:gap-4"
        >

            {/* Capital prestado */}
                <article className="relative min-h-32 overflow-hidden rounded-xl bg-surface-highlight p-4 md:min-h-[200px] md:p-6">

                    <img
                        src={isotipoPrevo}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-3 -bottom-7 w-40 opacity-15 md:right-0 md:-bottom-10 md:w-32 lg:-bottom-5 lg:w-52 xl:-right-7 xl:-bottom-14 xl:w-[264px]"
                    />

                    <div className="relative z-10">
                        <h2 className="text-base font-medium text-brand-secondary">
                            Capital prestado
                        </h2>

                        <p className="mt-2 text-[2rem]/9 font-bold text-text-primary md:text-4xl">
                            {formatearMoneda(capitalCentavos)}
                        </p>
                    </div>

                </article>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-4">

                {/* Préstamos registrados */}
                <Card elemento="article" variante="compacta" className="max-md:row-span-2 max-md:grid max-md:grid-rows-subgrid max-md:gap-0">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Préstamos registrados
                    </h2>

                    <p className="mt-1 text-2xl font-semibold text-text-primary">
                        {cantidadPrestamos}
                    </p>
                </Card>

                {/* Total a cobrar */}
                <Card elemento="article" variante="compacta" className="max-md:row-span-2 max-md:grid max-md:grid-rows-subgrid max-md:gap-0">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Total a cobrar
                    </h2>

                    <p className="mt-1 text-2xl font-semibold text-text-primary">
                        {formatearMoneda(totalCentavos)}
                    </p>
                </Card>

            </div>
        </section>
    );
}
