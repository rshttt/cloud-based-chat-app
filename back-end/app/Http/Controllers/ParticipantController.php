<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminOnlyRequest;
use App\Models\Participant;
use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Requests\Participant\StoreRequest;
use App\Enums\Conversation\ConversationType;
use App\Enums\Participant\ParticipantRoleType;
use App\Http\Requests\Conversation\PreventIDORRequest;
use App\Http\Requests\Participant\AdminRoleOnlyRequest;

class ParticipantController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $participants = Participant::with(['user', 'conversation'])->get();

            return $this->successResponse('participants retrieved successfully', 200, [
                'participants' => $participants
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Display a listing of the resource by specific conversation.
     */
    public function indexByConversation(PreventIDORRequest $request, string $conversation_id)
    {
        try {
            $participants = Participant::where('conversation_id', $conversation_id)
                ->with(['user'])
                ->get();

            if ($participants->isEmpty()) {
                return $this->successResponse('participants not found', 200, [
                    'participants' => []
                ]);
            }

            return $this->successResponse('participants retrieved successfully', 200, [
                'participants' => $participants
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Display a listing of the resource of user itself.
     */
    public function indexByUser(Request $request)
    {
        try {
            $participants = $request->user()
                ->participants()
                ->get()
                ->load('conversation');

            if ($participants->isEmpty()) {
                return $this->successResponse('participants not found', 200, [
                    'participants' => []
                ]);
            }

            return $this->successResponse('participants retrieved successfully', 200, [
                'participants' => $participants
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Add a new member to a conversation.
     */
    public function addMember(AdminRoleOnlyRequest $request, string $conversation_id, string $user_id)
    {
        try {
            $conversation = $request->getConversation();

            if ((string) $conversation->type === (string) ConversationType::Direct->value) {
                return $this->errorResponse('cannot add participants to a direct conversation', 400);
            }

            if (!$request->targetUserChecker()) {
                return $this->errorResponse('target user not found', 404);
            }

            $isAlreadyParticipant = Participant::where([
                'conversation_id' => $conversation_id,
                'user_id' => $user_id,
            ])->first();

            if ($isAlreadyParticipant) {
                return $this->errorResponse('user is already a participant', 400);
            }

            $participant = Participant::create([
                'conversation_id' => $conversation_id,
                'user_id' => $user_id,
                'role' => ParticipantRoleType::default(),
            ]);

            return $this->successResponse('participant created successfully', 201, [
                'participant' => $participant
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(PreventIDORRequest $request, string $conversation_id, string $user_id)
    {
        try {
            $participant = Participant::where([
                'conversation_id' => $conversation_id,
                'user_id' => $user_id,
            ])->with('user')->first();

            if (!$participant) {
                return $this->errorResponse('participant not found', 404);
            }

            return $this->successResponse('participant retrieved successfully', 200, [
                'participant' => $participant
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function setUserRole(AdminRoleOnlyRequest $request, string $conversation_id, string $user_id)
    {
        try {
            if ((string) $request->user()->user_id === (string) $user_id) {
                return $this->errorResponse('you cannot change your own role', 400);
            }

            if (!$request->targetUserChecker()) {
                return $this->errorResponse('target user not found', 404);
            }

            $participant = Participant::where([
                'conversation_id' => $conversation_id,
                'user_id' => $user_id,
            ])->first();

            if (!$participant) {
                return $this->errorResponse('participant not found', 404);
            }

            $newRole = (string) $participant->role === (string) ParticipantRoleType::Admin->value
                ? ParticipantRoleType::Member->value
                : ParticipantRoleType::Admin->value;

            Participant::where([
                'conversation_id' => $conversation_id,
                'user_id' => $user_id,
            ])->update(['role' => $newRole]);

            $participant->role = $newRole;
            
            return $this->successResponse('participant role updated successfully', 200, [
                'participant' => $participant
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Remove a participant from conversation.
     */
    public function kickMember(AdminRoleOnlyRequest $request, string $conversation_id, string $user_id)
    {
        try {
            if ((string) $request->user()->user_id === (string) $user_id) {
                return $this->errorResponse('you cannot remove yourself from the conversation', 400);
            }

            if (!$request->targetUserChecker()) {
                return $this->errorResponse('target user not found', 404);
            }

            $deletedParticipant = Participant::where([
                'conversation_id' => $conversation_id,
                'user_id' => $user_id,
            ])->delete();

            if (!$deletedParticipant) {
                return $this->errorResponse('participant not found in this conversation', 404);
            }
            
            return $this->successResponse('participant removed successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Leave the specified conversation.
     */
    public function leave(PreventIDORRequest $request, string $conversation_id)
    {
        try {
            $conversation = $request->getConversation();

            if ((string) $conversation->type === (string) ConversationType::Direct->value) {
                return $this->errorResponse('cannot leave direct conversation', 400);
            }

            if ((string) $conversation->pivot->role === (string) ParticipantRoleType::Admin->value) {
                $adminCount = Participant::where('conversation_id', $conversation_id)
                    ->where('role', ParticipantRoleType::Admin->value)
                    ->count();

                if ($adminCount <= 1) {
                    return $this->errorResponse('cannot leave conversation if you are the only admin', 400);
                }
            }

            Participant::where([
                'user_id' => $request->user()->user_id,
                'conversation_id' => $conversation_id,
            ])->delete();

            return $this->successResponse('left conversation successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
