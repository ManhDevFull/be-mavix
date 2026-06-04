"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocketGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const auth_service_1 = require("./auth.service");
const env_1 = require("./env");
let SocketGateway = class SocketGateway {
    constructor(authService) {
        this.authService = authService;
    }
    async handleConnection(client) {
        try {
            const authHeader = client.handshake.headers.authorization || client.handshake.auth?.token;
            if (!authHeader) {
                console.warn("Socket connection rejected: No authorization header or token");
                client.disconnect();
                return;
            }
            await this.authService.requireUser(authHeader);
            console.log("Socket authenticated successfully");
        }
        catch (err) {
            console.error("Socket authentication failed:", err instanceof Error ? err.message : err);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
    }
    async handleJoinRestaurant(client, restaurantId) {
        console.log(`Socket ${client.id} joining restaurant_${restaurantId}`);
        const roomName = `restaurant_${restaurantId}`;
        await client.join(roomName);
        return { event: "joined", data: roomName };
    }
    emitToRestaurant(restaurantId, event, data) {
        this.server.to(`restaurant_${restaurantId}`).emit(event, data);
    }
};
exports.SocketGateway = SocketGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], SocketGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)("join_restaurant"),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Number]),
    __metadata("design:returntype", Promise)
], SocketGateway.prototype, "handleJoinRestaurant", null);
exports.SocketGateway = SocketGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: env_1.appEnv.frontendUrl,
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], SocketGateway);
//# sourceMappingURL=socket.gateway.js.map