export function App() {
    return (
        <main className="min-h-screen bg-surface-default p-10">
            <h1 className="font-brand text-4xl font-bold text-text-primary">
                Prevo
            </h1>

            <p className="mt-2 text-text-secondary">
                Gestor de préstamos
            </p>

            <button
                type="button"
                className="mt-6 rounded-xl bg-brand-primary px-6 py-3 font-semibold text-brand-secondary"
            >
                Nuevo préstamo
            </button>
        </main>
    );
}