import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Controller('properties')
export class PropertyController {
  constructor(
    @Inject('PROPERTY_SERVICE') private propertyClient: ClientProxy,
  ) {}

  @Post()
  async createProperty(@Body() createPropertyDto: any) {
    return this.propertyClient
      .send({ cmd: 'create_property' }, createPropertyDto)
      .toPromise();
  }

  @Get()
  async getAllProperties() {
    return this.propertyClient
      .send({ cmd: 'get_all_properties' }, {})
      .toPromise();
  }

  @Get(':id')
  async getProperty(@Param('id') id: string) {
    return this.propertyClient
      .send({ cmd: 'get_property' }, id)
      .toPromise();
  }

  @Put(':id')
  async updateProperty(@Param('id') id: string, @Body() updateData: any) {
    return this.propertyClient
      .send({ cmd: 'update_property' }, { id, updateData })
      .toPromise();
  }

  @Delete(':id')
  async deleteProperty(@Param('id') id: string) {
    return this.propertyClient
      .send({ cmd: 'delete_property' }, id)
      .toPromise();
  }
}