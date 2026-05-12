import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetCurrentUserId = createParamDecorator(
  (data: undefined, context: ExecutionContext): number => {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    // Try to get id from different possible locations
    const userId = user?.id || user?.sub || user?.userId;
    
    if (!userId) {
      throw new Error('User ID not found in request');
    }
    
    return userId;
  },
);