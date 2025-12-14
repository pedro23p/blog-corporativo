import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Toast } from "primereact/toast";
import AppTitle from "../components/AppTitle";
import * as yup from "yup";
import axios from "axios";

type FieldErrors = Partial<Record<"name" | "email" | "password", string>>;

const schema = yup.object({
    name: yup.string().trim().required("Informe seu nome."),
    email: yup
        .string()
        .trim()
        .email("E-mail inválido.")
        .required("Informe um e-mail."),
    password: yup
        .string()
        .required("Informe uma senha.")
        .min(8, "A senha deve ter pelo menos 8 caracteres."),
});

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toast = useRef<Toast>(null);
    const navigate = useNavigate();

    const mapYupErrors = (err: yup.ValidationError): FieldErrors => {
        const out: FieldErrors = {};
        err.inner.forEach((e) => {
            if (e.path && !out[e.path as keyof FieldErrors]) {
                out[e.path as keyof FieldErrors] = e.message;
            }
        });
        return out;
    };

    const getAxiosMessage = (err: unknown): string => {
        if (axios.isAxiosError(err)) {
            const data = err.response?.data as any;
            const msgFromErrorsObj =
                data?.errors &&
                typeof data.errors === "object" &&
                Object.values<any>(data.errors)[0]?.[0];
            return (
                data?.message ||
                data?.error ||
                msgFromErrorsObj ||
                err.message ||
                "Não foi possível concluir o cadastro."
            );
        }
        if (err instanceof Error) return err.message;
        return "Não foi possível concluir o cadastro.";
    };
    const clearFieldError = (field: keyof FieldErrors) => {
        if (fieldErrors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isSubmitting) return;
        setSubmitError(null);
        setFieldErrors({});
        setIsSubmitting(true);
        try {
            await schema.validate({ name, email, password }, { abortEarly: false });
        } catch (err) {
            setIsSubmitting(false);
            if (err instanceof yup.ValidationError) {
                setFieldErrors(mapYupErrors(err));
                return;
            }
            setSubmitError("Erro de validação. Tente novamente.");
            return;
        }

        try {
            await api.post("/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password,
            });
            toast.current?.show({
                severity: "success",
                summary: "Cadastro concluído",
                detail: "Sua conta foi criada com sucesso!",
                life: 2500,
            });

            await new Promise((resolve) => setTimeout(resolve, 2500));

            navigate("/login", { replace: true });
        } catch (err) {
            const msg = getAxiosMessage(err);
            setSubmitError(msg);
            toast.current?.show({
                severity: "error",
                summary: "Falha no cadastro",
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
                <h2 className="m-0 mb-3 text-center">Criar conta</h2>
                <form onSubmit={handleSubmit} className="p-fluid">
                    <div className="field">
                        <InputText
                            id="name"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                clearFieldError("name");
                            }}
                            placeholder="Nome"
                            aria-invalid={!!fieldErrors.name}
                            required
                        />
                        {fieldErrors.name && (
                            <small className="p-error">{fieldErrors.name}</small>
                        )}
                    </div>
                    <div className="field">
                        <InputText
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                clearFieldError("email");
                            }}
                            placeholder="E-mail"
                            aria-invalid={!!fieldErrors.email}
                            autoComplete="email"
                            required
                        />
                        {fieldErrors.email && (
                            <small className="p-error">{fieldErrors.email}</small>
                        )}
                    </div>
                    <div className="field">
                        <Password
                            id="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                clearFieldError("password");
                            }}
                            toggleMask
                            feedback={false}
                            placeholder="Senha"
                            aria-invalid={!!fieldErrors.password}
                            autoComplete="new-password"
                            required
                            pt={{ input: { className: "w-full" } }}
                        />
                        {fieldErrors.password && (
                            <small className="p-error">{fieldErrors.password}</small>
                        )}
                    </div>
                    {submitError && (
                        <Message
                            severity="error"
                            text={submitError}
                            className="w-full mb-2"
                        />
                    )}
                    <Button
                        type="submit"
                        label={isSubmitting ? "Cadastrando..." : "Cadastrar"}
                        icon={
                            isSubmitting ? "pi pi-spin pi-spinner" : "pi pi-user-plus"
                        }
                        className="w-full mb-3"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                    />

                    <Button
                        type="button"
                        label="Voltar ao login"
                        className="p-button-text w-full"
                        onClick={() => navigate("/login")}
                    />
                </form>
            </div>
        </div>
    );
}
