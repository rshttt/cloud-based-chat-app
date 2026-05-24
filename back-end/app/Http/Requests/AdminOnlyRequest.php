<?php

namespace App\Http\Requests;

class AdminOnlyRequest extends BaseRequest
{
    protected string $errorMessage = 'Resource ini hanya bisa diakses oleh admin.';

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Verifikasi Otorisasi (Role-Based Access Control):
        // Memastikan hanya user berstatus 'admin' yang diizinkan melihat seluruh database user.
        return (string) $this->user()->role === 'admin';
    }
}
