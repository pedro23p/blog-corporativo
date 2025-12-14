import { api } from "../lib/api";
import type { Post } from "../types/index";

export const getPosts = async (): Promise<Post[]> => {
  const { data } = await api.get("/posts");
  return data.data;
};

export const getPostById = async (id: number): Promise<Post> => {
  const res = await api.get<{ data: Post }>(`/posts/${id}`);
  return res.data.data;
};

export const deletePost = async (id: number) => {
  await api.delete(`/posts/${id}`);
};

export const createPost = async (payload: { titulo: string; conteudo: string }): Promise<Post> => {
  const { data } = await api.post<Post>("/posts", payload);
  return data;
};

export const updatePost = async (
  id: number,
  payload: { titulo: string; conteudo: string }
): Promise<Post> => {
  const { data } = await api.put<Post>(`/posts/${id}`, payload);
  return data;
};

