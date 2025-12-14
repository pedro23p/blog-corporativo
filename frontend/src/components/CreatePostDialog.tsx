import { useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Toast } from "primereact/toast";
import * as yup from "yup";
import { createPost } from "../services/postsService";

type Props = {
  visible: boolean;
  onHide: () => void;
  onSuccess: () => void; 
};

type FieldErrors = Partial<Record<"titulo" | "conteudo", string>>;

const schema = yup.object({
  titulo: yup.string().trim().required("Informe o título."),
  conteudo: yup.string().trim().required("Informe o conteúdo."),
});

export default function CreatePostDialog({ visible, onHide, onSuccess }: Props) {
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toast = useRef<Toast>(null);

  const resetForm = () => {
    setTitulo("");
    setConteudo("");
    setFieldErrors({});
    setSubmitError(null);
  };

  const handleHide = () => {
    if (!isSubmitting) {
      resetForm();
      onHide();
    }
  };

  const handleSave = async () => {
    if (isSubmitting) return;
    setSubmitError(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await schema.validate({ titulo, conteudo }, { abortEarly: false });
    } catch (err) {
      setIsSubmitting(false);
      if (err instanceof yup.ValidationError) {
        const out: FieldErrors = {};
        err.inner.forEach((e) => {
          if (e.path && !out[e.path as keyof FieldErrors]) {
            out[e.path as keyof FieldErrors] = e.message;
          }
        });
        setFieldErrors(out);
        return;
      }
      setSubmitError("Erro de validação. Tente novamente.");
      return;
    }

    try {
      await createPost({ titulo: titulo.trim(), conteudo: conteudo.trim() });
      toast.current?.show({
        severity: "success",
        summary: "Post criado",
        detail: "Seu post foi salvo com sucesso.",
        life: 2000,
      });
      await new Promise((r) => setTimeout(r, 800));
      resetForm();
      onSuccess(); 
      onHide();    
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Não foi possível criar o post.";
      setSubmitError(msg);
      toast.current?.show({
        severity: "error",
        summary: "Falha ao criar",
        detail: msg,
        life: 3000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const footer = (
    <div className="flex justify-content-end gap-2">
      <Button label="Cancelar" className="p-button-text" onClick={handleHide} disabled={isSubmitting} />
      <Button
        label={isSubmitting ? "Salvando..." : "Salvar"}
        icon={isSubmitting ? "pi pi-spin pi-spinner" : "pi pi-check"}
        onClick={handleSave}
        loading={isSubmitting}
      />
    </div>
  );

  return (
    <Dialog
      header="Novo Post"
      visible={visible}
      style={{ width: "32rem", maxWidth: "95vw" }}
      modal
      onHide={handleHide}
      footer={footer}
    >
      <Toast ref={toast} />

      <div className="flex flex-column gap-3">
        <div>
          <label htmlFor="titulo" className="block mb-2 text-600">Título</label>
          <InputText
            id="titulo"
            value={titulo}
            onChange={(e) => {
              setTitulo(e.target.value);
              if (fieldErrors.titulo) setFieldErrors((p) => ({ ...p, titulo: undefined }));
            }}
            placeholder="Digite o título"
            className={fieldErrors.titulo ? "p-invalid w-full" : "w-full"}
          />
          {fieldErrors.titulo && <small className="p-error">{fieldErrors.titulo}</small>}
        </div>

        <div>
          <label htmlFor="conteudo" className="block mb-2 text-600">Conteúdo</label>
          <InputTextarea
            id="conteudo"
            value={conteudo}
            onChange={(e) => {
              setConteudo(e.target.value);
              if (fieldErrors.conteudo) setFieldErrors((p) => ({ ...p, conteudo: undefined }));
            }}
            placeholder="Escreva o conteúdo…"
            autoResize
            rows={5}
            className={fieldErrors.conteudo ? "p-invalid w-full" : "w-full"}
          />
          {fieldErrors.conteudo && <small className="p-error">{fieldErrors.conteudo}</small>}
        </div>

        {submitError && <Message severity="error" text={submitError} />}
      </div>
    </Dialog>
  );
}
