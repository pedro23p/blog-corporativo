<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthService
{
    public function register(array $data): User
    {
        $data['password'] = Hash::make($data['password']);
        return User::create($data);
    }

    public function login(string $email, string $password): ?string
    {
        $token = auth('api')->attempt(['email'=>$email,'password'=>$password]);
        return $token ?: null;
    }

    public function me(): ?User
    {
        return auth('api')->user();
    }
}
