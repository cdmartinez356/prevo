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
            className="grid gap-4 md:grid-cols-2"
        >

            {/* Capital prestado */}
                <article className="relative min-h-[200px] overflow-hidden rounded-xl bg-surface-highlight p-6">

                    <img
                        src={isotipoPrevo}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-5 right-0 w-52 opacity-15 lg:w-56 xl:-right-7 xl:-bottom-14 xl:w-[264px]"
                    />

                    <div className="relative z-10">
                        <h2 className="text-base font-medium text-brand-secondary">
                            Capital prestado
                        </h2>

                        <p className="mt-2 text-4xl font-bold text-text-primary">
                            {formatearMoneda(capitalCentavos)}
                        </p>
                    </div>

                </article>

            <div className="grid gap-4">

                {/* Préstamos registrados */}
                <Card elemento="article" variante="compacta">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Préstamos registrados
                    </h2>

                    <p className="mt-1 text-2xl font-semibold text-text-primary">
                        {cantidadPrestamos}
                    </p>
                </Card>

                {/* Total a cobrar */}
                <Card elemento="article" variante="compacta">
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
