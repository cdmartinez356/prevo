import {
    Wallet,
    ContactRound,
    HandCoins,
    ChartNoAxesCombined,
    CalendarDays,
    Settings
} from "lucide-react";

import logoPrevo from "../../assets/branding/logo-prevo.svg";

const opciones = [
    { nombre: "Préstamos", Icono: Wallet, activo: true },
    { nombre: "Clientes", Icono: ContactRound, activo: false },
    { nombre: "Pagos", Icono: HandCoins, activo: false },
    { nombre: "Estadísticas", Icono: ChartNoAxesCombined, activo: false },
    { nombre: "Calendario", Icono: CalendarDays, activo: false },
    { nombre: "Configuración", Icono: Settings, activo: false }
];

export function Sidebar() {
    return (
        <aside className="border-b border-border-default bg-surface-default lg:border-b-0 lg:border-r">

            <div className="p-8 lg:flex lg:h-26 lg:items-center">
                <img
                    src={logoPrevo}
                    alt="Prevo"
                    className="h-10 w-auto lg:h-auto lg:w-[100px]"
                />
            </div>

            <nav aria-label="Navegación principal" className="p-4">
                <ul className="space-y-1">
                    {opciones.map(({ nombre, Icono, activo }) => (
                        <li
                            key={nombre}
                            aria-current={activo ? "page" : undefined}
                            className={
                                `relative flex items-center gap-3 rounded-md px-3 py-3 text-sm ${
                                    activo
                                        ? "bg-brand-secondary/10 font-semibold text-text-primary"
                                        : "text-text-secondary"
                                }`
                            }
                        >
                            {activo && (
                                <span className="absolute left-0 h-7 w-1 rounded-full bg-brand-secondary" />
                            )}

                            <Icono
                                size={20}
                                strokeWidth={2}
                                aria-hidden="true"
                                className={activo ? "text-brand-secondary" : ""}
                            />

                            {nombre}
                        </li>
                    ))}
                </ul>
            </nav>

        </aside>
    );
}
