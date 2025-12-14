<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'        => $this->id,
            'titulo'    => $this->titulo,
            'conteudo'  => $this->whenLoaded('autor', fn() => $this->conteudo),
            'autor'     => [
                'id'   => $this->autor->id ?? null,
                'nome' => $this->autor->name ?? null,
            ],
            'criadoEm'  => $this->created_at?->toISOString(),
            'atualizadoEm' => $this->updated_at?->toISOString(),
        ];
    }
}
