<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexMessageRequest extends FormRequest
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
            'ngl_id' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'report_status' => ['sometimes', 'nullable', 'string', Rule::in(['reported', 'unreported'])],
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
            'ngl_id.integer' => 'ngl_id harus berupa angka yang valid.',
            'ngl_id.min' => 'ngl_id harus berupa angka yang valid.',
            'report_status.in' => 'report_status harus reported atau unreported.',
        ];
    }
}
