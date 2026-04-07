import React from 'react';
import type { Message } from '../types';

interface Props {
  message: Message;
  isMine: boolean;
}

const MessageBubble: React.FC<Props> = ({ message, isMine }) => {
  const time = new Date(message.createdAt).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className={`max-w-[70%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {message.type === 'IMAGE' ? (
          <div
            className={`rounded-2xl overflow-hidden shadow-sm ${
              isMine ? 'rounded-br-sm' : 'rounded-bl-sm'
            }`}
          >
            <img
              src={message.content}
              alt="Ảnh"
              className="max-w-[240px] max-h-[240px] object-cover"
              loading="lazy"
            />
          </div>
        ) : (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
              isMine
                ? 'bg-orange-500 text-white rounded-br-sm'
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
            }`}
          >
            {message.content}
          </div>
        )}
        <span className="text-[10px] text-gray-400 px-1">{time}</span>
      </div>
    </div>
  );
};

export default React.memo(MessageBubble);
