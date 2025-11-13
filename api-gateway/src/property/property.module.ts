import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PropertyController } from './property.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'PROPERTY_SERVICE',
        transport: Transport.TCP,
        options: {
          host: '127.0.0.1',
          port: 3001,
        },
      },
    ]),
  ],
  controllers: [PropertyController],
})
export class PropertyModule {}