export type LoginResponse = {
  token: string;
};

export type PostAutor = {
  id: number;
  nome: string | null;
};

export type Post = {
  id: number;
  titulo: string;
  conteudo: string | null;
  autor: PostAutor | null;
  criadoEm: string;
  atualizadoEm: string;
};

export type ApiListResponse<T> = {
  data: T[];
};
