<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Enums\Message\MessageType;
use App\Http\Requests\AdminOnlyRequest;
use App\Http\Requests\Conversation\PreventIDORRequest as PreventConversationIDORRequest;
use App\Http\Requests\Message\PreventIDORRequest as PreventMessageIDORRequest;
use App\Http\Requests\Message\StoreRequest;
use App\Http\Requests\Message\UpdateRequest;

class MessageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $messages = Message::with(['conversation', 'user'])->get();

            return $this->successResponse('messages retrieved successfully', 200, [
                'messages' => $messages
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Display messages from conversation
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
     * Store a newly created resource in storage.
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

            return $this->successResponse('message created successfully', 201, [
                'message' => $message,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update messages from conversation to read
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
     * Update the specified resource in storage.
     */
    public function update(UpdateRequest $request, string $message_id)
    {
        try {
            $validatedData = $request->validated();

            $message = $request->getMessage();
            
            $message->update([
                'content' => $validatedData['content'],
            ]);

            return $this->successResponse('message updated successfully', 200, [
                'message' => $message,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Remove the specified resource from storage.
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
