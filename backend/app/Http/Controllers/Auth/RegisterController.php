<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\AuthRegisterRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class RegisterController extends Controller
{
    public function __construct(private AuthService $service) {}

    public function __invoke(AuthRegisterRequest $request): JsonResponse
    {
        $user = $this->service->register($request->validated());
        return response()->json([
            'message' => 'Usuário registrado.',
            'user'    => ['id'=>$user->id,'name'=>$user->name,'email'=>$user->email],
        ], 201);
    }
}
