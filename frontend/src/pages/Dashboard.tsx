import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Card } from "primereact/card";
import { getPosts, deletePost } from "../services/postsService";
import type { Post } from "../types";
import PostsTable from "../components/PostsTable";
import CreatePostDialog from "../components/CreatePostDialog";
import EditPostDialog from "../components/EditPostDialog";
import AppTitle from "../components/AppTitle";

function decodeJwtPayload(token?: string | null): Record<string, any> | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}
function extractUserIdFromToken(token?: string | null): number | null {
  const p = decodeJwtPayload(token);
  if (!p) return null;
  const raw = p.sub ?? p.user_id ?? p.userId ?? p.id ?? null;
  const n = typeof raw === "string" ? Number(raw) : typeof raw === "number" ? raw : null;
  return Number.isFinite(n as number) ? (n as number) : null;
}


export default function Dashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const toastRef = useRef<Toast>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const currentUserId = useMemo(() => extractUserIdFromToken(token), [token]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const list = await getPosts();
      setPosts(list);
    } catch (err: any) {
      toastRef.current?.show({
        severity: "error",
        summary: "Erro ao buscar posts",
        detail: err?.response?.data?.message || "Tente novamente.",
        life: 3500,
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchPosts();
  }, []);

  
  const handleLogout = () =>
    confirmDialog({
      header: "Sair do sistema",
      message: "Tem certeza que deseja sair?",
      acceptLabel: "Sair",
      rejectLabel: "Cancelar",
      acceptClassName: "p-button-danger",
      accept: () => {
        logout();
        navigate("/login", { replace: true });
      },
    });

  const handleRefresh = async () => {
    await fetchPosts();
    toastRef.current?.show({ severity: "success", summary: "Atualizado", detail: "Lista recarregada.", life: 1500 });
  };

  const handleEdit = (post: Post) => {
    setEditId(post.id);
    setShowEdit(true);
  };

  const handleDelete = (post: Post) =>
    confirmDialog({
      header: "Excluir post",
      message: `Tem certeza que deseja excluir o post #${post.id}?`,
      acceptLabel: "Excluir",
      rejectLabel: "Cancelar",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await deletePost(post.id);
          await fetchPosts();
          toastRef.current?.show({ severity: "success", summary: "Excluído", detail: `Post #${post.id} removido.`, life: 2000 });
        } catch (err: any) {
          toastRef.current?.show({
            severity: "error",
            summary: "Falha ao excluir",
            detail: err?.response?.data?.message || "Tente novamente.",
            life: 3500,
          });
        }
      },
    });

  return (
    <div className="p-3">
      <Toast ref={toastRef} />
      <ConfirmDialog />

      <Card className="mb-2 border-round surface-card shadow-1 p-0">
        <div
          className="flex align-items-center justify-content-between w-full flex-wrap px-2 py-1"
          style={{ minHeight: "50px" }}
        >
          <div className="flex align-items-center gap-1">
            <Button
              label="Novo Post"
              icon="pi pi-plus"
              onClick={() => setShowCreate(true)}
              className="p-button-sm"
            />
            <Button
              label="Atualizar"
              icon="pi pi-refresh"
              onClick={handleRefresh}
              outlined
              className="p-button-sm"
            />
          </div>

          <div className="flex justify-content-center flex-grow-1 text-center">
            <AppTitle />
          </div>

          <div className="flex align-items-center gap-1">
            <span className="p-input-icon-left">
              <InputText
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Buscar…"
                className="p-inputtext-sm"
                style={{ height: "32px" }}
              />
            </span>
            <Button
              label="Sair"
              icon="pi pi-sign-out"
              className="p-button-danger p-button-sm"
              onClick={handleLogout}
            />
          </div>
        </div>
      </Card>

      <PostsTable
        posts={posts}
        loading={loading}
        globalFilter={globalFilter}
        onEdit={handleEdit}
        onDelete={handleDelete}
        currentUserId={currentUserId}
      />

      <CreatePostDialog visible={showCreate} onHide={() => setShowCreate(false)} onSuccess={fetchPosts} />
      <EditPostDialog visible={showEdit} postId={editId} onHide={() => setShowEdit(false)} onSuccess={fetchPosts} />
    </div>
  );
}
