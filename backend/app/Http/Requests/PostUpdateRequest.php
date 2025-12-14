<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PostUpdateRequest extends FormRequest
{
    public function authorize(): bool { return true; }
    public function rules(): array {
        return [
            'titulo'   => ['sometimes','string','max:160'],
            'conteudo' => ['sometimes','string'],
        ];
    }
}
