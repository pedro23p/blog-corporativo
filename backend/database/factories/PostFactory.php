<?php

namespace Database\Factories;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PostFactory extends Factory
{
    protected $model = Post::class;

    public function definition(): array
    {
        return [
            'titulo' => $this->faker->sentence(4),
            'conteudo' => $this->faker->paragraph(5),
            'user_id' =>1,
        ];
    }
}
