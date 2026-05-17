<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Conversation;
use App\Models\Participant;
use Illuminate\Validation\Rule;
use App\Conversation\ConversationType;

class ConversationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Verifikasi Otorisasi (Role-Based Access Control):
        // Memastikan hanya user berstatus 'admin' yang diizinkan melihat seluruh database user.
        if ((string) $request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'unauthorized to access this resource'
            ], 403);
        }

        $conversations = Conversation::with('participants')->with('messages')->get();

        return response()->json([
            'conversation' => $conversations,
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 'bail' berarti menghentikan validasi untuk field ini jika aturan pertama sudah gagal.
        // jika username kosong (required gagal), Laravel langsung stop dan tidak akan mengecek (string, max:255).
        $validatedData = $request->validate([
            'type' => [
                'bail', 'required', Rule::enum(ConversationType::class),
            ],
            'name' => [
                'bail', 'nullable', 'string', 'max:255'
            ],
        ]);

        // karena di file User.php memiliki casts() ['password' => 'hashed'], Laravel akan OTOMATIS mengenkripsi password sehingga bisa langsung melempar $validatedData
        $conversation = Conversation::create($validatedData);

        $participant = Participant::create([
            'conversation_id' => $conversation->conversation_id,
            'user_id' => $request->user()->user_id,
        ]);

        if (!$conversation || !$participant) {
            return response()->json([
                'message' => 'failed to create conversation or participant',
            ], 400);
        }

        return response()->json([
            'conversation' => $conversation,
            'participant' => $participant,
            'message' => 'conversation created successfully',
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
