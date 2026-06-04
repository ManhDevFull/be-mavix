import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    MessageBody,
    ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { AuthService } from "./auth.service";
import { appEnv } from "./env";

@WebSocketGateway({
    cors: {
        origin: appEnv.frontendUrl,
        credentials: true,
    },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server!: Server;

    constructor(private readonly authService: AuthService) { }

    async handleConnection(client: Socket) {
        try {
            const authHeader = client.handshake.headers.authorization || client.handshake.auth?.token;
            if (!authHeader) {
                console.warn("Socket connection rejected: No authorization header or token");
                client.disconnect();
                return;
            }

            // Basic verification to ensure user is logged in
            await this.authService.requireUser(authHeader);
            console.log("Socket authenticated successfully");
        } catch (err) {
            console.error("Socket authentication failed:", err instanceof Error ? err.message : err);
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        // Clean up if needed
    }

    @SubscribeMessage("join_restaurant")
    async handleJoinRestaurant(
        @ConnectedSocket() client: Socket,
        @MessageBody() restaurantId: number
    ) {
        console.log(`Socket ${client.id} joining restaurant_${restaurantId}`);
        // Join the room for this specific restaurant
        const roomName = `restaurant_${restaurantId}`;
        await client.join(roomName);
        return { event: "joined", data: roomName };
    }

    // Helper method to emit events to a specific restaurant
    emitToRestaurant(restaurantId: number, event: string, data: any) {
        this.server.to(`restaurant_${restaurantId}`).emit(event, data);
    }
}
