<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Message $message;

    /**
     * Create a new event instance.
     */
    public function __construct(Message $message)
    {
        $this->message = $message;
        $this->message->loadMissing(['conversation.participants', 'user']);
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        $this->message->loadMissing('conversation.participants');

        $channels = [
            new PrivateChannel('conversation.' . $this->message->conversation_id),
        ];

        if ($this->message->conversation) {
            $participants = $this->message->conversation->participants;
            foreach ($participants as $participant) {
                $channels[] = new PrivateChannel('user.' . $participant->user_id);
            }
        }

        return $channels;
    }

    /**
     * Get the data to broadcast.
     *
     * @return array
     */
    public function broadcastWith(): array
    {
        $this->message->loadMissing('user');

        return [
            'message' => $this->message,
        ];
    }
}
