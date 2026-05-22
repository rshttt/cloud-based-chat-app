<?php

namespace App\Http\Controllers;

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
use App\Models\Participant;

class ConversationController extends Controller
{
    /**
     * Display a listing of ALL the conversation.
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $conversations = Conversation::with(['participants', 'messages'])->get();

            return $this->successResponse('conversations retrieved successfully', 200, [
                'conversations' => $conversations
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Display a listing of the conversation based on current logged in user.
     */
    public function indexAsUser(Request $request)
    {
        try {
            $user = $request->user();

            $conversations = $user
                ->conversations()
                ->with(['participants', 'messages'])
                ->get()
                ->sortByDesc(fn($cnv) => $cnv->messages->max('created_at') ?? $cnv->created_at)
                ->values();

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
     * Store a newly created resource in storage.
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

                return $conversation->load('participants');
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
     * Display the specified resource.
     */
    public function show(PreventIDORRequest $request, string $conversation_id)
    {
        try {
            $conversation = $request->getConversation()->load(['participants', 'messages']);

            return $this->successResponse('conversation retrieved successfully', 200, [
                'conversation' => $conversation,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update the specified resource in storage.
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
     * Remove the specified resource from storage.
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
