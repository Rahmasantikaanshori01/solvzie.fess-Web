<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePlatformSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'app_name' => ['required', 'string', 'min:2', 'max:100'],
            'description' => ['required', 'string', 'max:255'],
            'notifications_enabled' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'app_name.required' => 'Nama aplikasi wajib diisi.',
            'app_name.string' => 'Nama aplikasi harus berupa teks.',
            'app_name.min' => 'Nama aplikasi minimal 2 karakter.',
            'app_name.max' => 'Nama aplikasi maksimal 100 karakter.',
            'description.required' => 'Deskripsi aplikasi wajib diisi.',
            'description.string' => 'Deskripsi aplikasi harus berupa teks.',
            'description.max' => 'Deskripsi aplikasi maksimal 255 karakter.',
            'notifications_enabled.required' => 'Status notifikasi aktif wajib diisi.',
            'notifications_enabled.boolean' => 'Status notifikasi aktif harus berupa boolean.',
        ];
    }
}
