import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetCurrentUser = createParamDecorator(
  (data: string | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      return null;
    }
    
    // If a specific property is requested, return that
    if (data) {
      return user[data];
    }
    
    // Otherwise return the full user object
    return user;
  },
);