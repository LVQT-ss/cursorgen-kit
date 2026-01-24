import {
    WebSocketGateway,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { UseGuards, Inject, forwardRef } from '@nestjs/common';
// Need WsJwtGuard logic eventually

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class ChatGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        @Inject(forwardRef(() => ChatService))
        private readonly chatService: ChatService
    ) { }

    @SubscribeMessage('joinRoom')
    handleJoinRoom(@MessageBody() roomId: string, @ConnectedSocket() client: Socket) {
        client.join(roomId);
        return { event: 'joined', room: roomId };
    }

    @SubscribeMessage('leaveRoom')
    handleLeaveRoom(@MessageBody() roomId: string, @ConnectedSocket() client: Socket) {
        client.leave(roomId);
        return { event: 'left', room: roomId };
    }

    // Real-time message handling will go here
    sendMessageToRoom(roomId: string, message: any) {
        this.server.to(roomId).emit('chat:message', message);
    }

    sendNotificationToUser(userId: string, payload: any) {
        // Assuming client joins room "user:userId" or just "userId"
        // Let's standardise on "userId" for now, or "user_userId"
        // For simplicity, let's assume the client joins their userId as a room.
        this.server.to(userId).emit('notification:new', payload);
    }
}
