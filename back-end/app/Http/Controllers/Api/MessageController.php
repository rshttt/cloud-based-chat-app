<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Enums\Message\MessageType;
use App\Http\Requests\AdminOnlyRequest;
use App\Http\Requests\Conversation\PreventIDORRequest as PreventConversationIDORRequest;
use App\Http\Requests\Message\PreventIDORRequest as PreventMessageIDORRequest;
use App\Http\Requests\Message\StoreRequest;
use App\Http\Requests\Message\UpdateRequest;
use App\Events\MessageSent;

class MessageController extends Controller
{
    /**
     * Mendapatkan semua riwayat Message di sistem (Khusus Admin).
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $messages = Message::with(['conversation', 'user'])->paginate(25);

            return $this->successResponse('messages retrieved successfully', 200, [
                'messages' => $messages
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mendapatkan seluruh daftar Message di dalam suatu Conversation.
     */
    public function indexByConversation(PreventConversationIDORRequest $request, string $conversation_id)
    {
        try {
            $conversation = $request->getConversation();

            $messages = $conversation
                ->messages()
                ->with([
                    'user' => fn($q) => $q->select('user_id', 'username', 'profile_picture_url')
                ])
                ->latest('created_at')
                ->cursorPaginate(15);

            return $this->successResponse('messages retrieved successfully', 200, [
                'messages' => $messages
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengirim Message baru ke dalam Conversation.
     */
    public function store(StoreRequest $request, string $conversation_id)
    {
        try {
            $validatedData = $request->validated();

            $message = Message::create([
                'conversation_id' => $conversation_id,
                'sender_id' => $request->user()->user_id,
                'content' => $validatedData['content'],
                'type' => $validatedData['type'],
                'is_read' => false,
                'read_at' => null,
            ]);

            broadcast(new MessageSent($message))->toOthers();

            return $this->successResponse('message created successfully', 201, [
                'message' => $message,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Menandai seluruh Message di dalam Conversation sebagai telah dibaca (Read).
     */
    public function setRead(PreventConversationIDORRequest $request, string $conversation_id)
    {
        try {
            $request->getConversation()
                ->messages()
                ->where('is_read', false)
                ->where('sender_id', '!=', $request->user()->user_id)
                ->update([
                    'is_read' => true,
                    'read_at' => now(),
                ]);

            return $this->successResponse('messages read successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengubah/mengedit konten Message yang telah dikirim.
     * Hanya bisa dilakukan dalam 10 menit setelah pesan dikirim.
     */
    public function update(UpdateRequest $request, string $message_id)
    {
        try {
            $validatedData = $request->validated();

            $message = $request->getMessage();

            // Cek apakah pesan masih dalam batas waktu 10 menit
            $createdAt = $message->created_at;
            $now = now();
            $diffInMinutes = $createdAt->diffInMinutes($now);

            if ($diffInMinutes > 10) {
                return $this->errorResponse('Pesan hanya bisa diedit dalam 10 menit setelah dikirim.', 403);
            }
            
            $message->update([
                'content' => $validatedData['content'],
                // 'is_edited' => true,
            ]);

            return $this->successResponse('message updated successfully', 200, [
                'message' => $message,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Menghapus Message (Tarik pesan dari semua orang di dalam Conversation).
     */
    public function destroy(PreventMessageIDORRequest $request, string $message_id)
    {
        try {
            $message = $request->getMessage();

            $message->update([
                'content' => null,
                'type' => MessageType::default(),
            ]);

            return $this->successResponse('message deleted successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
