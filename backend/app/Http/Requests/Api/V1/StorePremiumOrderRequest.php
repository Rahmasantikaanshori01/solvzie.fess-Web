<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePremiumOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('plan_code'))) {
            $this->merge([
                'plan_code' => strtoupper(trim($this->input('plan_code'))),
            ]);
        }

        if (is_string($this->input('payment_method'))) {
            $this->merge([
                'payment_method' => strtolower(trim($this->input('payment_method'))),
            ]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $purchasableCodes = collect(config('membership.plans', []))
            ->filter(static fn (array $plan): bool => (bool) ($plan['purchasable'] ?? false))
            ->keys()
            ->values()
            ->all();

        $paymentMethods = config('membership.payment_methods', ['bank', 'qris']);

        return [
            'plan_code' => ['required', 'string', Rule::in($purchasableCodes)],
            'payment_method' => ['required', 'string', Rule::in($paymentMethods)],
            'payment_proof' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'plan_code.required' => 'Paket Premium wajib dipilih.',
            'plan_code.in' => 'Hanya paket WEEK atau MONTH yang dapat dibeli.',
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
            'payment_method.in' => 'Metode pembayaran harus bank atau qris.',
            'payment_proof.required' => 'Bukti pembayaran wajib diunggah.',
            'payment_proof.file' => 'Bukti pembayaran harus berupa file gambar.',
            'payment_proof.image' => 'Bukti pembayaran harus berupa gambar yang valid.',
            'payment_proof.mimes' => 'Format bukti pembayaran harus JPG, JPEG, atau PNG.',
            'payment_proof.max' => 'Ukuran bukti pembayaran maksimal 5 MB.',
        ];
    }
}
