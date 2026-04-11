import React from 'react';
import type { Message } from '../types';

interface Props {
  message: Message;
  isMine: boolean;
}

function formatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

const MessageBubble: React.FC<Props> = ({ message, isMine }) => {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[70%] flex flex-col gap-1 ${isMine ? 'items-end' : 'items-start'}`}>
        {message.type === 'IMAGE' ? (
          <div className={`rounded-2xl overflow-hidden shadow-sm ${isMine ? 'rounded-br-sm' : 'rounded-bl-sm'}`}>
            <img
              src={message.content}
              alt="Ảnh"
              className="max-w-[260px] max-h-[260px] object-cover"
              loading="lazy"
            />
            <p className="text-xs text-gray-500 px-2 pb-2 pt-1 bg-white">Here's a preview from our studio.</p>
          </div>
        ) : (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
              isMine
                ? 'bg-gray-800 text-white rounded-br-none'
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}
          >
            {message.content}
          </div>
        )}
        <span className="text-[11px] text-gray-400 px-1">{formatTime(message.createdAt)}</span>
      </div>
    </div>
  );
};

export default React.memo(MessageBubble);
