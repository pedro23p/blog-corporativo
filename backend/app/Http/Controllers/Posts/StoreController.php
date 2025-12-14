<?php

namespace App\Http\Controllers\Posts;

use App\Http\Controllers\Controller;
use App\Http\Requests\PostStoreRequest;
use App\Http\Resources\PostResource;
use App\Services\PostService;
use Illuminate\Http\JsonResponse;

class StoreController extends Controller
{
    public function __construct(private PostService $service) {}

    public function __invoke(PostStoreRequest $request): JsonResponse
    {
        $post = $this->service->create($request->validated(), auth('api')->id());
        return (new PostResource($post->load('autor:id,name')))
            ->response()
            ->setStatusCode(201);
    }
}
