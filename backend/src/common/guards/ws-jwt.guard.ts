// backend/src/common/guards/ws-jwt.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class WsJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient();
    
    // Get token from auth or headers
    let token = client.handshake.auth.token;
    if (!token && client.handshake.headers.authorization) {
      token = client.handshake.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      throw new WsException('Unauthorized: No token provided');
    }
    
    try {
      const secret = process.env.JWT_ACCESS_SECRET;
      if (!secret) {
        throw new WsException('JWT secret not configured');
      }
      
      const decoded = jwt.verify(token, secret);
      client.data.user = decoded;
      client.data.userId = (decoded as any).sub;
      return true;
    } catch (error) {
      throw new WsException('Unauthorized: Invalid token');
    }
  }
}