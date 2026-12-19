const formatoMoneda = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

export function formatearMoneda(centavos: number): string {
    return formatoMoneda.format(centavos / 100);
}
