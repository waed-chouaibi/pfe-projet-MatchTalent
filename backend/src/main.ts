import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { join } from 'path';
import * as cors from 'cors';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Serve static files from uploads directory
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
    setHeaders: (res, path, stat) => {
      if (process.env.NODE_ENV === 'production') {
        res.setHeader('Cache-Control', 'public, max-age=3600');
      } else {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
    },
  });

  // ✅ FIXED: CORS configuration with x-user-role header
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://127.0.0.1:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'X-Requested-With',
      'Origin',
      'Access-Control-Allow-Origin',
      'x-user-role',      // ✅ ADDED - Your frontend sends this header
      'X-User-Role',      // ✅ ADDED - Capitalized version for safety
    ],
    exposedHeaders: ['Content-Disposition', 'Authorization'],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // ValidationPipe configuration
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = process.env.PORT || 3001;
  const host = process.env.HOST || 'localhost';
  
  try {
    await app.listen(port, '0.0.0.0');
    const baseUrl = `http://${host}:${port}`;
    
    console.log(`\n🚀 Server is running on ${baseUrl}`);
    console.log(`✅ CORS enabled for ports: 5173, 5174, 5175, 3000`);
    console.log(`✅ Allowed headers: Content-Type, Authorization, x-user-role`);
    console.log(`📁 Static files served from: ${baseUrl}/uploads/`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`\n📋 Available endpoints:`);
    console.log(`   - POST /auth/signin - Login`);
    console.log(`   - GET /entreprises - Get all companies`);
    console.log(`   - GET /entreprises/:id - Get company by ID`);
    console.log(`   - GET /entreprises/search?q= - Search companies`);
    console.log(`   - GET /entreprises/industry/:industry - Filter by industry`);
    console.log(`   - GET /entreprises/industries - Get all industries`);
    console.log(`   - GET /profile/me - Get profile`);
    console.log(`   - PUT /profile/update - Update profile`);
    console.log(`   - POST /upload/image - Upload profile image`);
    console.log(`   - GET /uploads/* - Static files`);
    console.log(`\n`);
  } catch (err: any) {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Port ${port} is already in use.`);
      console.error(`   Please free the port or change PORT in .env file.\n`);
      process.exit(1);
    } else {
      console.error(`\n❌ Failed to start server:`, err.message);
      console.error(err.stack);
      throw err;
    }
  }
}

bootstrap();