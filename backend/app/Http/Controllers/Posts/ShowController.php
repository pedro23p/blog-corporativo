<?php

namespace App\Http\Controllers\Posts;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Services\PostService;

class ShowController extends Controller
{
    public function __construct(private PostService $service) {}

    public function __invoke(int $id): PostResource
    {
        $post = $this->service->find($id);
        return new PostResource($post->loadMissing('autor:id,name'));
    }
}
