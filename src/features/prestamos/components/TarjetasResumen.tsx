import isotipoPrevo from "../../../assets/branding/isotipo-prevo.svg";

interface TarjetasResumenProps {
    capitalCentavos: number;
    cantidadPrestamos: number;
    totalCentavos: number;
}

const formatoMoneda = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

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
                        className="pointer-events-none absolute -bottom-5 right-0 w-52 opacity-15"
                    />

                    <div className="relative z-10">
                        <h2 className="text-base font-medium text-brand-secondary">
                            Capital prestado
                        </h2>

                        <p className="mt-2 text-4xl font-bold text-text-primary">
                            {formatoMoneda.format(capitalCentavos / 100)}
                        </p>
                    </div>

                </article>

            <div className="grid gap-4">

                {/* Préstamos registrados */}
                <article className="rounded-xl border border-border-default p-4">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Préstamos registrados
                    </h2>

                    <p className="mt-1 text-2xl font-semibold text-text-primary">
                        {cantidadPrestamos}
                    </p>
                </article>

                {/* Total a cobrar */}
                <article className="rounded-xl border border-border-default p-4">
                    <h2 className="text-sm font-medium text-text-secondary">
                        Total a cobrar
                    </h2>

                    <p className="mt-1 text-2xl font-semibold text-text-primary">
                        {formatoMoneda.format(totalCentavos / 100)}
                    </p>
                </article>

            </div>
        </section>
    );
}