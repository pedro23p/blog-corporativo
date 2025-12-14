<?php

namespace App\Http\Controllers\Posts;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Services\PostService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class IndexController extends Controller
{
    public function __construct(private PostService $service) {}

    public function __invoke(): AnonymousResourceCollection
    {
        $posts = $this->service->list();
        return PostResource::collection($posts);
    }
}
