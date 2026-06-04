import { MessageCircle } from 'lucide-react';

export default function EmptyChat() {
  return (
    <div className="empty-chat">
      <div className="empty-chat-icon">
        <MessageCircle />
      </div>
      <h2>Chat App</h2>
      <p>Pilih percakapan dari sidebar atau mulai chat baru untuk memulai obrolan.</p>
    </div>
  );
}
