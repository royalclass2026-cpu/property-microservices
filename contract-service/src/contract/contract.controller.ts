import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ContractService } from './contract.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { ContractStatus } from './contract.entity';

@Controller('contracts')
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createContractDto: CreateContractDto) {
    return this.contractService.create(createContractDto);
  }

  @Get()
  findAll() {
    return this.contractService.findAll();
  }

  @Get('active')
  findActive() {
    return this.contractService.findActiveContracts();
  }

  @Get('expiring')
  findExpiring(@Query('days') days: string) {
    const daysFromNow = parseInt(days, 10) || 30;
    return this.contractService.findExpiringContracts(daysFromNow);
  }

  @Get('property/:propertyId')
  findByProperty(@Param('propertyId') propertyId: string) {
    return this.contractService.findByProperty(propertyId);
  }

  @Get('tenant/:tenantId')
  findByTenant(@Param('tenantId') tenantId: string) {
    return this.contractService.findByTenant(tenantId);
  }

  @Get('landlord/:landlordId')
  findByLandlord(@Param('landlordId') landlordId: string) {
    return this.contractService.findByLandlord(landlordId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contractService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateContractDto: UpdateContractDto) {
    return this.contractService.update(id, updateContractDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ContractStatus,
  ) {
    return this.contractService.updateStatus(id, status);
  }

  @Patch(':id/activate')
  activate(@Param('id') id: string) {
    return this.contractService.activate(id);
  }

  @Patch(':id/terminate')
  terminate(@Param('id') id: string) {
    return this.contractService.terminate(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.contractService.remove(id);
  }

  @Post('check-expired')
  checkExpired() {
    return this.contractService.checkAndUpdateExpiredContracts();
  }
}
