<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Post;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Ayrton Senna',
            'email' => 'ayrtonsenna@hotmail.com',
            'password' => bcrypt('12345678'),
        ]);

         Post::create([
            'titulo' => 'Boas-vindas ao Blog!',
            'conteudo' => 'Este é o primeiro post criado automaticamente pelo seed.',
            'user_id' => $user->id,
        ]);

    }
}
