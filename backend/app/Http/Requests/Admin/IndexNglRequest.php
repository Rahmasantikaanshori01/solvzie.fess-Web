<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexNglRequest extends FormRequest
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
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
            'type' => ['sometimes', 'nullable', 'string', Rule::in(['songfess', 'menfess'])],
            'status' => ['sometimes', 'nullable', 'string', Rule::in(['active', 'inactive'])],
            'search' => ['sometimes', 'nullable', 'string'],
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
            'type.in' => 'Tipe NGL harus songfess atau menfess.',
            'status.in' => 'Status harus active atau inactive.',
        ];
    }
}
