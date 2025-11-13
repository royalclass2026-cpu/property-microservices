import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('api');
  await app.listen(3000);
  console.log('🚀 API Gateway is running on http://localhost:3000');
  console.log('📍 Test endpoint: http://localhost:3000/api/properties');
}
bootstrap();