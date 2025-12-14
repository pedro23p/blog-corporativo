<?php

namespace App\Http\Controllers\Posts;

use App\Http\Controllers\Controller;
use App\Http\Requests\PostUpdateRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Auth\Access\AuthorizationException;

class UpdateController extends Controller
{
    public function __construct(private PostService $service) {}

    /**
     * @throws AuthorizationException
     */
    public function __invoke(PostUpdateRequest $request, Post $post): PostResource
    {
        $this->authorize('update', $post);
        $post = $this->service->update($post, $request->validated());
        return new PostResource($post->load('autor:id,name'));
    }
}
