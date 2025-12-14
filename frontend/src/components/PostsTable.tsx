import { useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { ProgressBar } from "primereact/progressbar";
import { Card } from "primereact/card";
import type { Post } from "../types";

type Props = {
  posts: Post[];
  loading: boolean;
  globalFilter: string;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
  currentUserId?: number | null;
  currentUserName?: string | null;
};

export default function PostsTable({
  posts,
  loading,
  globalFilter,
  onEdit,
  onDelete,
  currentUserId,
  currentUserName,
}: Props) {
  const navigate = useNavigate();

  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }),
    []
  );

  const canEditDelete = (row: Post) => !!currentUserId && row.autor?.id === currentUserId;

  const idBody = (row: Post) => (
    <Link to={`/posts/${row.id}`} style={{ textDecoration: "none" }}>
      <Tag value={`#${row.id}`} severity="info" className="cursor-pointer hover:shadow-2 transition-duration-200" />
    </Link>
  );

  const tituloBody = (row: Post) => <span className="text-900">{row.titulo}</span>;

  const conteudoBody = (row: Post) => {
    if (!row.conteudo) return <span className="text-500">—</span>;
    const truncated = row.conteudo.length > 80 ? row.conteudo.slice(0, 80) + "…" : row.conteudo;
    return (
      <div className="flex align-items-center gap-2">
        <span className="white-space-nowrap overflow-hidden text-overflow-ellipsis">{truncated}</span>
      </div>
    );
  };

  const autorBody = (row: Post) =>
    row.autor ? <Tag value={row.autor.nome ?? `ID ${row.autor.id}`} rounded /> : <span className="text-500">—</span>;

  const criadoBody = (row: Post) =>
    row.criadoEm ? <span className="text-700">{dateFormatter.format(new Date(row.criadoEm))}</span> : <span>—</span>;

  const atualizadoBody = (row: Post) =>
    row.atualizadoEm ? <span className="text-700">{dateFormatter.format(new Date(row.atualizadoEm))}</span> : <span>—</span>;

  const viewBody = (row: Post) => (
    <Button label="Ver detalhes" onClick={() => navigate(`/posts/${row.id}`)} outlined />
  );

  const actionsBody = (row: Post) => {
    const allowed = canEditDelete(row);
    return (
      <div className="flex align-items-center gap-1">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-text p-button-sm"
          aria-label="Editar"
          onClick={() => onEdit(row)}
          disabled={!allowed}
          tooltip={!allowed ? "Você não tem permissão para esta ação" : undefined}
          tooltipOptions={{ position: "top", showOnDisabled: true }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-text p-button-danger p-button-sm"
          aria-label="Excluir"
          onClick={() => onDelete(row)}
          disabled={!allowed}
          tooltip={!allowed ? "Você não tem permissão para esta ação" : undefined}
          tooltipOptions={{ position: "top", showOnDisabled: true }}
        />
      </div>
    );
  };

  return (
    <Card className="shadow-1">
      {currentUserName && (
        <div className="p-3 text-center">
          <span className="text-600 text-sm mr-1">Bem-vindo,</span>
          <span className="text-primary font-bold text-lg">{currentUserName}</span>
        </div>
      )}


      {loading ? (
        <div className="p-5">
          <ProgressBar mode="indeterminate" style={{ height: "6px" }} />
        </div>
      ) : (
        <DataTable<Post[]>
          value={posts}
          dataKey="id"
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 20, 50]}
          removableSort
          sortMode="multiple"
          filterDisplay="row"
          stripedRows
          showGridlines
          responsiveLayout="scroll"
          emptyMessage="Nenhum post encontrado."
          globalFilter={globalFilter}
          className="p-datatable-sm"
          header={
            <div className="flex align-items-center justify-content-between">
              <div className="text-xl font-semibold">Posts</div>
              <div className="text-600">Total: {posts.length}</div>
            </div>
          }
        >
          <Column field="id" header="ID" body={idBody} sortable style={{ width: "8rem" }} />
          <Column field="titulo" header="Título" body={tituloBody} sortable />
          <Column header="Conteúdo" body={conteudoBody} />
          <Column header="Autor" body={autorBody} sortable />
          <Column header="Criado em" body={criadoBody} sortable style={{ width: "14rem" }} />
          <Column header="Atualizado em" body={atualizadoBody} sortable style={{ width: "14rem" }} />
          <Column header="Detalhes" body={viewBody} style={{ width: "12rem" }} />
          <Column header="Ações" body={actionsBody} style={{ width: "8rem" }} />
        </DataTable>
      )}
    </Card>
  );
}
