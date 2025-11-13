import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PropertyService } from './property.service';
import { CreatePropertyDto } from './dto/create-property.dto';

@Controller()
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) {}

  @MessagePattern({ cmd: 'create_property' })
  async createProperty(@Payload() createPropertyDto: CreatePropertyDto) {
    return this.propertyService.create(createPropertyDto);
  }

  @MessagePattern({ cmd: 'get_all_properties' })
  async getAllProperties() {
    return this.propertyService.findAll();
  }

  @MessagePattern({ cmd: 'get_property' })
  async getProperty(@Payload() id: string) {
    return this.propertyService.findOne(id);
  }

  @MessagePattern({ cmd: 'update_property' })
  async updateProperty(@Payload() data: { id: string; updateData: any }) {
    return this.propertyService.update(data.id, data.updateData);
  }

  @MessagePattern({ cmd: 'delete_property' })
  async deleteProperty(@Payload() id: string) {
    return this.propertyService.remove(id);
  }
}