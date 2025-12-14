<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\AuthLoginRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    public function __construct(private AuthService $service) {}

    public function __invoke(AuthLoginRequest $request): JsonResponse
    {
        $token = $this->service->login($request->email, $request->password);
        if (!$token) {
            return response()->json(['message'=>'Credenciais inválidas'], 401);
        }
        return response()->json([
            'access_token' => $token,
            'token_type'   => 'bearer',
            'expires_in'   => auth('api')->factory()->getTTL() * 60,
        ]);
    }
}
