<?php

namespace App\Http\Controllers\Posts;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Response;

class DestroyController extends Controller
{
    public function __construct(private PostService $service) {}

    /**
     * @throws AuthorizationException
     */
    public function __invoke(Post $post): Response
    {
        $this->authorize('delete', $post);
        $this->service->delete($post);
        return response()->noContent();
    }
}
