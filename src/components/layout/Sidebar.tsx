import { useEffect, useId, useRef, useState } from "react";
import {
    Wallet,
    ContactRound,
    HandCoins,
    ChartNoAxesCombined,
    CalendarDays,
    Settings,
    Menu,
    X
} from "lucide-react";

import logoPrevo from "../../assets/branding/logo-prevo.svg";
import { IconButton } from "../ui/IconButton";
import { abrirDialogo, cerrarDialogo } from "../ui/cerrarDialogo";

const opciones = [
    { nombre: "Préstamos", Icono: Wallet, activo: true },
    { nombre: "Clientes", Icono: ContactRound, activo: false },
    { nombre: "Pagos", Icono: HandCoins, activo: false },
    { nombre: "Estadísticas", Icono: ChartNoAxesCombined, activo: false },
    { nombre: "Calendario", Icono: CalendarDays, activo: false },
    { nombre: "Configuración", Icono: Settings, activo: false }
];

function Navegacion() {
    return (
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
    );
}

export function Sidebar() {
    const drawer = useRef<HTMLDialogElement>(null);
    const botonMenu = useRef<HTMLButtonElement>(null);
    const pulsacionExterior = useRef(false);
    const [menuAbierto, setMenuAbierto] = useState(false);
    const idDrawer = useId();

    useEffect(() => {
        const escritorio = window.matchMedia("(min-width: 80rem)");
        function cerrarEnEscritorio() {
            if (escritorio.matches) drawer.current?.close();
        }

        escritorio.addEventListener("change", cerrarEnEscritorio);
        return () => escritorio.removeEventListener("change", cerrarEnEscritorio);
    }, []);

    function abrirMenu() {
        if (!drawer.current || drawer.current.open) return;
        abrirDialogo(drawer.current);
        setMenuAbierto(true);
    }

    function cerrarMenu() {
        if (drawer.current?.open) return;
        pulsacionExterior.current = false;
        setMenuAbierto(false);
        botonMenu.current?.focus({ preventScroll: true });
    }

    return (
        <>
            <aside className="hidden border-r border-border-default bg-surface-default xl:block">
                <div className="flex h-26 items-center p-8">
                    <img src={logoPrevo} alt="Prevo" className="h-auto w-[100px]" />
                </div>
                <Navegacion />
            </aside>

            <header className="sticky top-0 z-20 border-b border-border-default bg-surface-default pt-[env(safe-area-inset-top,0px)] xl:hidden">
                <div className="flex h-(--altura-contenido-header) items-center gap-4 px-4">
                    <IconButton
                        ref={botonMenu}
                        icono={Menu}
                        variante="navegacion"
                        aria-label="Abrir menú"
                        aria-haspopup="dialog"
                        aria-controls={idDrawer}
                        aria-expanded={menuAbierto}
                        onClick={abrirMenu}
                    />
                    <img src={logoPrevo} alt="Prevo" className="w-21" />
                </div>
            </header>

            <dialog
                ref={drawer}
                id={idDrawer}
                data-menu=""
                aria-label="Menú de Prevo"
                onClose={cerrarMenu}
                onCancel={evento => {
                    evento.preventDefault();
                    void cerrarDialogo(drawer.current);
                }}
                onPointerDown={evento => {
                    const borde = evento.currentTarget.getBoundingClientRect();
                    pulsacionExterior.current = evento.target === evento.currentTarget &&
                        (evento.clientX < borde.left || evento.clientX >= borde.right);
                }}
                onClick={evento => {
                    const borde = evento.currentTarget.getBoundingClientRect();
                    if (pulsacionExterior.current && evento.target === evento.currentTarget &&
                        (evento.clientX < borde.left || evento.clientX >= borde.right)) {
                        void cerrarDialogo(drawer.current);
                    }
                    pulsacionExterior.current = false;
                }}
                className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[280px] max-w-full overflow-y-auto overscroll-contain bg-surface-default pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] text-text-primary backdrop:bg-black/40 xl:hidden"
            >
                <div className="flex h-17 items-center justify-between gap-3 px-4">
                    <img src={logoPrevo} alt="Prevo" className="w-21" />
                    <IconButton
                        icono={X}
                        variante="navegacion"
                        aria-label="Cerrar menú"
                        onClick={() => void cerrarDialogo(drawer.current)}
                    />
                </div>
                <Navegacion />
            </dialog>
        </>
    );
}
