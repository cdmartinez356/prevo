import { Layout } from "./components/layout/Layout";

export function App() {
    return (
        <Layout>

            <h1 className="text-3xl font-bold text-text-primary">
                Préstamos
            </h1>

            <p className="mt-1 text-sm text-text-secondary">
                Administra y consulta tus préstamos.
            </p>

        </Layout>
    );
}