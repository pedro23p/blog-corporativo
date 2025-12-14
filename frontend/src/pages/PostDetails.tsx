import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "primereact/card";
import { Tag } from "primereact/tag";
import { Skeleton } from "primereact/skeleton";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";

import type { Post } from "../types";
import { getPostById } from "../services/postsService";

export default function PostDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const toastRef = useRef<Toast>(null);
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const data = await getPostById(Number(id));
        setPost(data);
      } catch (err: any) {
        toastRef.current?.show({
          severity: "error",
          summary: "Erro ao carregar post",
          detail: err?.response?.data?.message || "Tente novamente.",
          life: 3500,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const Header = (
    <div className="flex align-items-center justify-content-between">
      <div className="text-xl font-semibold">Detalhes do Post</div>
      <div>
        <Tag value={`#${id}`} severity="info" />
      </div>
    </div>
  );

  return (
    <div className="p-3">
      <Toast ref={toastRef} />

      <div className="mb-3">
        <Button type="button" className="p-button-text" onClick={() => navigate(-1)}>
          Voltar
        </Button>
      </div>

      <Card header={Header} className="shadow-1">
        {loading ? (
          <div className="grid">
            <div className="col-12 md:col-6">
              <Skeleton width="10rem" className="mb-2" />
              <Skeleton height="2rem" className="mb-3" />
            </div>
            <div className="col-12 md:col-6">
              <Skeleton width="10rem" className="mb-2" />
              <Skeleton height="2rem" className="mb-3" />
            </div>
            <div className="col-12">
              <Skeleton width="8rem" className="mb-2" />
              <Skeleton height="8rem" />
            </div>
          </div>
        ) : post ? (
          <div className="grid">
            <div className="col-12 md:col-6">
              <div className="text-600 mb-1">Título</div>
              <div className="text-900 text-lg">{post.titulo}</div>
            </div>

            <div className="col-12 md:col-6">
              <div className="text-600 mb-1">Autor</div>
              {post.autor ? (
                <Tag value={post.autor.nome || `ID ${post.autor.id}`} rounded />
              ) : (
                <span className="text-500">—</span>
              )}
            </div>

            <div className="col-12 md:col-6">
              <div className="text-600 mb-1">Criado em</div>
              <div className="text-900">
                {post.criadoEm ? new Date(post.criadoEm).toLocaleString("pt-BR") : "—"}
              </div>
            </div>

            <div className="col-12 md:col-6">
              <div className="text-600 mb-1">Atualizado em</div>
              <div className="text-900">
                {post.atualizadoEm ? new Date(post.atualizadoEm).toLocaleString("pt-BR") : "—"}
              </div>
            </div>

            <div className="col-12">
              <div className="text-600 mb-1">Conteúdo</div>
              <div className="text-900">{post.conteudo || <span className="text-500">—</span>}</div>
            </div>
          </div>
        ) : (
          <div className="text-500">Post não encontrado.</div>
        )}
      </Card>
    </div>
  );
}
