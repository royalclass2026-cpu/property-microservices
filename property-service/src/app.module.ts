import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PropertyModule } from './property/property.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/properties'),
    PropertyModule,
  ],
})
export class AppModule {}