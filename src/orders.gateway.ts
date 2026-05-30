import {
  WebSocketGateway,
  WebSocketServer
} from "@nestjs/websockets";
import { Server } from "socket.io";
import { appEnv } from "./env";

@WebSocketGateway({
  cors: {
    origin: appEnv.frontendUrl
  }
})
export class OrdersGateway {
  @WebSocketServer()
  server!: Server;

  emitOrderCreated(payload: unknown) {
    this.server.emit("order:created", payload);
  }
}
