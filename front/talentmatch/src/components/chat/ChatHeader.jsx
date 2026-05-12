import React from 'react';
import { Phone, Video, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const ChatHeader = ({ selectedChat, getInitials, isOnline }) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar className="ring-2 ring-primary/20">
          <AvatarFallback className="bg-gradient-to-r from-primary to-primary/80 text-white">
            {getInitials(selectedChat.nom, selectedChat.prenom)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-gray-900">
            {selectedChat.prenom ? `${selectedChat.prenom} ${selectedChat.nom}` : selectedChat.nom || "User"}
          </p>
          <p className="text-xs flex items-center gap-1">
            <span className={cn(
              "w-2 h-2 rounded-full",
              isOnline ? "bg-green-500 animate-pulse" : "bg-gray-400"
            )} />
            <span className="text-gray-500">
              {isOnline ? "Online" : "Offline"}
            </span>
          </p>
        </div>
      </div>
      <div className="flex gap-1">
        <Button size="icon" variant="ghost" className="hover:bg-gray-100 rounded-full">
          <Phone className="w-4 h-4 text-gray-600" />
        </Button>
        <Button size="icon" variant="ghost" className="hover:bg-gray-100 rounded-full">
          <Video className="w-4 h-4 text-gray-600" />
        </Button>
        <Button size="icon" variant="ghost" className="hover:bg-gray-100 rounded-full">
          <MoreVertical className="w-4 h-4 text-gray-600" />
        </Button>
      </div>
    </div>
  );
};

export default React.memo(ChatHeader);