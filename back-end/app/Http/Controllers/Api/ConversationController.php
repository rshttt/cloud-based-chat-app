<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Conversation;
use Illuminate\Support\Facades\DB;
use App\Enums\Conversation\ConversationType;
use App\Enums\Participant\ParticipantRoleType;
use App\Http\Requests\AdminOnlyRequest;
use App\Http\Requests\Conversation\PreventIDORRequest;
use App\Http\Requests\Conversation\StoreRequest;
use App\Http\Requests\Conversation\UpdateRequest;
use App\Http\Requests\Participant\AdminRoleOnlyRequest;
use App\Models\User;

class ConversationController extends Controller
{
    /**
     * Mendapatkan semua daftar Conversation di sistem (Khusus Admin).
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $conversations = Conversation::with(['participants', 'messages'])->paginate(25);

            return $this->successResponse('conversations retrieved successfully', 200, [
                'conversations' => $conversations
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mendapatkan daftar Conversation milik User yang sedang login.
     */
    public function indexAsUser(Request $request)
    {
        try {
            $user = $request->user();

            $conversations = $user
                ->conversations()
                ->with(['latestMessage', 'users'])
                ->withCount([
                    'messages as unread_count' => function ($query) use ($user) {
                        $query->where('is_read', false)
                              ->where('sender_id', '!=', $user->user_id);
                    }
                ])
                ->withMax('messages as latestMessage_date', 'created_at')
                ->orderByDesc('latestMessage_date')
                ->cursorPaginate(15);

            if ($conversations->isEmpty()) {
                return $this->successResponse('conversations not found', 200, [
                    'conversations' => []
                ]);
            }

            return $this->successResponse('conversations retrieved successfully', 200, [
                'conversations' => $conversations
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Membuat Conversation baru (Direct Message atau Grup).
     */
    public function store(StoreRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $conversationData = DB::transaction(function () use ($validatedData, $request) {
                $user = $request->user();
                $userID = $user->user_id;
                $userRole = ParticipantRoleType::Admin->value;

                $bufferUserIDs = array_unique(
                    array_column($validatedData['participants'], 'user_id')
                );

                $uniqueUserIDs = array_filter(
                    $bufferUserIDs,
                    fn($id) => (string) $id !== (string) $userID
                );

                if (count($uniqueUserIDs) < 1) {
                    throw new \Exception('conversation must have at least 1 participant (excluding yourself).', 400);
                }

                if ((string) $validatedData['type'] === (string) ConversationType::Direct->value) {
                    if (count($uniqueUserIDs) > 1) {
                        throw new \Exception('conversation of type "' . ConversationType::Direct->value . '" can only be used for 1 participant.', 400);
                    }

                    $duplicateChecker = $user
                        ->conversations()
                        ->where('type', ConversationType::Direct->value)
                        ->whereHas('participants', fn($query) => $query->where('user_id', reset($uniqueUserIDs)))
                        ->first();

                    if ($duplicateChecker) {
                        throw new \Exception('conversation already exists', 409);
                    }

                    $userRole = ParticipantRoleType::default();
                }

                $conversation = Conversation::create([
                    'name' => $validatedData['name'] ?? null,
                    'type' => $validatedData['type'],
                ]);

                $participantsData = [];

                $participantsData[] = [
                    'user_id' => $userID,
                    'role' => $userRole,
                ];

                foreach ($uniqueUserIDs as $id) {
                    $participantsData[] = [
                        'user_id' => $id,
                        'role' => ParticipantRoleType::default(),
                    ];
                }

                $conversation->participants()->createMany($participantsData);

                return $conversation->load(['participants', 'users']);
            });

            return $this->successResponse('conversation created successfully', 201, [
                'conversation' => $conversationData,
            ]);
        } catch (\Exception $e) {
            $code = (int) $e->getCode();
            $validCode = (
                $code >= 400 && $code <= 599
            ) ? $code : 500;

            return $this->errorResponse($e->getMessage(), $validCode);
        }
    }

    /**
     * Mendapatkan detail dari suatu Conversation.
     */
    public function show(PreventIDORRequest $request, string $conversation_id)
    {
        try {
            $conversation = $request->getConversation()->load(['latestMessage', 'users']);

            return $this->successResponse('conversation retrieved successfully', 200, [
                'conversation' => $conversation,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengubah nama Conversation (Khusus Grup).
     */
    public function update(UpdateRequest $request, string $conversation_id)
    {
        try {
            $validatedData = $request->validated();

            $conversation = $request->getConversation();

            if ((string) $conversation->type === (string) ConversationType::Direct->value) {
                return $this->errorResponse('cannot change name of direct conversation', 400);
            }

            $conversation->update([
                'name' => $validatedData['name']
            ]);

            return $this->successResponse('conversation updated successfully', 200, [
                'conversation' => $conversation,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Menghapus Conversation secara permanen (Khusus Admin Grup).
     */
    public function destroy(AdminRoleOnlyRequest $request, string $conversation_id)
    {
        try {
            $request->getConversation()->delete();

            return $this->successResponse('conversation deleted successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
