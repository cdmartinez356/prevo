export async function cerrarDialogo(dialogo: HTMLDialogElement | null) {
    if (!dialogo?.open || dialogo.hasAttribute("data-saliendo")) return;

    dialogo.setAttribute("data-saliendo", "");
    const transiciones = dialogo.getAnimations({ subtree: true }).filter(
        animacion => animacion instanceof CSSTransition &&
            (animacion.transitionProperty === "opacity" || animacion.transitionProperty === "transform")
    );
    if (transiciones.length) {
        await Promise.allSettled(transiciones.map(animacion => animacion.finished));
    }

    dialogo.removeAttribute("data-saliendo");
    if (dialogo.open && dialogo.isConnected) dialogo.close();
}
export function abrirDialogo(dialogo: HTMLDialogElement | null) {
    if (!dialogo || dialogo.open) return;

    const raiz = document.documentElement;
    const anchoPrevio = raiz.getBoundingClientRect().width;
    dialogo.showModal();
    const reserva = Math.max(0, raiz.getBoundingClientRect().width - anchoPrevio);
    raiz.style.setProperty("--reserva-dialogo", `${reserva}px`);

    dialogo.addEventListener("close", () => {
        if (!document.querySelector("dialog[open]")) raiz.style.removeProperty("--reserva-dialogo");
    }, { once: true });
}
