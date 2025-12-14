<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'name' => 'Ayrton Senna',
            'email' => 'ayrtonsenna@hotmail.com',
            'password' => Hash::make('12345678'),
        ];
    }
}
