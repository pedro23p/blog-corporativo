import { useMemo, useRef, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";

import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Toast } from "primereact/toast";
import AppTitle from "../components/AppTitle";

type LocationState = { from?: { pathname?: string } } | null;
export default function Login() {
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();
    const location = useLocation() as Location & { state: LocationState };
    const toast = useRef<Toast>(null);

    const from = useMemo(
        () => location.state?.from?.pathname ?? "/dashboard",
        [location.state]
    );

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isSubmitting) return;

        setError(null);
        setIsSubmitting(true);

        try {
            await login(email, password);
            navigate(from, { replace: true });
        } catch (err: unknown) {
            const message =
                typeof err === "object" && err !== null
                    // @ts-expect-error acesso defensivo (Axios-like)
                    ? err?.response?.data?.message ??
                    (("message" in err && typeof (err as any).message === "string"
                        ? (err as any).message
                        : null) as string | null)
                    : null;

            const msg = message || "Usuário ou senha inválidos.";
            setError(msg);
            toast.current?.show({
                severity: "error",
                summary: "Falha no login",
                detail: msg,
                life: 3500,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-column align-items-center justify-content-center surface-ground px-3">
            <Toast ref={toast} />
            <AppTitle />
            <div className="surface-card p-4 shadow-2 border-round w-full sm:w-20rem md:w-25rem">
                <h2 className="m-0 mb-3 text-center">Login</h2>
                <form onSubmit={handleSubmit} className="p-fluid">
                    <div className="field">
                        <InputText
                            id="email"
                            type="email"
                            value={email}
                            autoComplete="username"
                            onChange={(e) => setEmail(e.target.value)}
                            aria-invalid={!!error}
                            placeholder="E-mail"
                            required
                        />
                    </div>
                    <div className="field">
                        <Password
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            toggleMask
                            feedback={false}
                            autoComplete="current-password"
                            placeholder="Senha"
                            aria-invalid={!!error}
                            required
                            pt={{ input: { className: "w-full" } }}
                        />
                    </div>
                    {error && (
                        <Message severity="error" text={error} className="w-full mb-2" />
                    )}
                    <Button
                        type="submit"
                        label={isSubmitting ? "Entrando..." : "Entrar"}
                        icon={isSubmitting ? "pi pi-spin pi-spinner" : "pi pi-sign-in"}
                        className="w-full mb-3"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                    />
                    <div className="text-center">
                        <Link
                            to="/register"
                            className="p-button p-button-text p-0 inline-flex align-items-center"
                        >
                            <i className="pi pi-user-plus mr-2" />
                            <u>Ainda não é cadastrado? Clique aqui</u>
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}