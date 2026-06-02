import { OnGatewayConnection, OnGatewayDisconnect } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { AuthService } from "./auth.service";
export declare class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly authService;
    server: Server;
    constructor(authService: AuthService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleJoinRestaurant(client: Socket, restaurantId: number): Promise<{
        event: string;
        data: string;
    }>;
    emitToRestaurant(restaurantId: number, event: string, data: any): void;
}
