<?php

namespace App\Services;

use App\Models\Post;
use Illuminate\Support\Collection;

class PostService
{
    public function list(): Collection
    {
        return Post::query()
            ->with('autor:id,name')
            ->select(['id', 'titulo', 'conteudo', 'user_id', 'created_at', 'updated_at'])
            ->latest('id')
            ->get();
    }

    public function find(int $id): Post
    {
        return Post::with('autor:id,name,email')->findOrFail($id);
    }

    public function create(array $data, int $userId): Post
    {
        $data['user_id'] = $userId;
        return Post::create($data);
    }

    public function update(Post $post, array $data): Post
    {
        $post->fill($data)->save();
        return $post->refresh();
    }

    public function delete(Post $post): void
    {
        $post->delete();
    }
}
