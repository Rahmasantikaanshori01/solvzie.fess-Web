<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\PremiumOrder
 */
class PremiumOrderResource extends JsonResource
{
    private bool $forAdmin = false;

    public function forAdmin(): self
    {
        $this->forAdmin = true;

        return $this;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $proofUrl = $this->payment_proof
            ? ($this->forAdmin
                ? url("/api/admin/premium-orders/{$this->id}/proof")
                : url("/api/v1/premium-orders/{$this->id}/proof"))
            : null;

        $data = [
            'id' => $this->id,
            'order_code' => $this->order_code,
            'plan_code' => $this->plan_code,
            'amount' => (int) $this->amount,
            'duration_days' => (int) $this->duration_days,
            'payment_method' => $this->payment_method,
            'has_payment_proof' => $this->payment_proof !== null,
            'payment_proof_url' => $proofUrl,
            'status' => $this->status,
            'rejection_reason' => $this->rejection_reason,
            'reviewed_at' => $this->reviewed_at?->toISOString(),
            'activated_at' => $this->activated_at?->toISOString(),
            'expires_at' => $this->expires_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];

        if ($this->forAdmin) {
            $data['user'] = $this->whenLoaded('user', fn () => [
                'id' => $this->user?->id,
                'username' => $this->user?->username ?? $this->user?->name,
                'email' => $this->user?->email,
            ]);
            $data['reviewed_by'] = $this->whenLoaded('reviewer', fn () => $this->reviewer ? [
                'id' => $this->reviewer->id,
                'username' => $this->reviewer->username,
            ] : null);
        }

        return $data;
    }
}
