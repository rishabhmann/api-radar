/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.NODE_ENV === 'production' ? ['prod-site'] : true,
    credentials: true,
  },
})
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(NotificationGateway.name);

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const accessToken = client.handshake?.auth.accessToken;

      if (!accessToken) throw new UnauthorizedException('No token provided');

      const payload: { subject: string; user: string; role: string } =
        this.jwtService.verify(accessToken, {
          secret: process.env.JWT_SECRET,
        });

      // Every socket for this user joins a room named after their user id
      await client.join(`user:${payload.subject}`);
      this.logger.log(`Client connected: user ${payload.subject}`);
    } catch {
      this.logger.warn(`Rejected unauthenticated socket connection`);
      client.disconnect(); // kick them out — invalid or missing token
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // Called by the API DOWN Listener when an API transitions from up → down
  notifyApiDown(userIds: string[], apiName: string, apiId: string) {
    userIds.forEach((userId) => {
      this.server.to(`user:${userId}`).emit('api-down', {
        apiId,
        apiName,
        message: `${apiName} appears to be down`,
        timestamp: new Date().toISOString(),
      });
    });
  }
}
