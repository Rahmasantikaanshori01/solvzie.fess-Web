<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexPremiumOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'status' => ['sometimes', 'nullable', 'string', Rule::in(['pending', 'approved', 'rejected'])],
            'plan_code' => ['sometimes', 'nullable', 'string', Rule::in(['WEEK', 'MONTH'])],
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'per_page.integer' => 'per_page harus antara 1 sampai 100.',
            'per_page.min' => 'per_page harus antara 1 sampai 100.',
            'per_page.max' => 'per_page harus antara 1 sampai 100.',
            'status.in' => 'Status harus pending, approved, atau rejected.',
            'plan_code.in' => 'Paket harus WEEK atau MONTH.',
        ];
    }
}
