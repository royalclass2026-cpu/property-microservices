import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract, ContractStatus } from './contract.entity';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';

@Injectable()
export class ContractService {
  constructor(
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
  ) {}

  async create(createContractDto: CreateContractDto): Promise<Contract> {
    // Validate dates
    const startDate = new Date(createContractDto.startDate);
    const endDate = new Date(createContractDto.endDate);

    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date');
    }

    const contract = this.contractRepository.create(createContractDto);
    return await this.contractRepository.save(contract);
  }

  async findAll(): Promise<Contract[]> {
    return await this.contractRepository.find();
  }

  async findOne(id: string): Promise<Contract> {
    const contract = await this.contractRepository.findOne({ where: { id } });
    if (!contract) {
      throw new NotFoundException(`Contract with ID ${id} not found`);
    }
    return contract;
  }

  async findByProperty(propertyId: string): Promise<Contract[]> {
    return await this.contractRepository.find({ where: { propertyId } });
  }

  async findByTenant(tenantId: string): Promise<Contract[]> {
    return await this.contractRepository.find({ where: { tenantId } });
  }

  async findByLandlord(landlordId: string): Promise<Contract[]> {
    return await this.contractRepository.find({ where: { landlordId } });
  }

  async findActiveContracts(): Promise<Contract[]> {
    return await this.contractRepository.find({
      where: { status: ContractStatus.ACTIVE }
    });
  }

  async findExpiringContracts(daysFromNow: number): Promise<Contract[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysFromNow);

    return await this.contractRepository
      .createQueryBuilder('contract')
      .where('contract.status = :status', { status: ContractStatus.ACTIVE })
      .andWhere('contract.endDate <= :futureDate', { futureDate })
      .andWhere('contract.endDate >= :now', { now: new Date() })
      .getMany();
  }

  async update(id: string, updateContractDto: UpdateContractDto): Promise<Contract> {
    const contract = await this.findOne(id);

    // Validate dates if both are being updated
    if (updateContractDto.startDate && updateContractDto.endDate) {
      const startDate = new Date(updateContractDto.startDate);
      const endDate = new Date(updateContractDto.endDate);

      if (endDate <= startDate) {
        throw new BadRequestException('End date must be after start date');
      }
    }

    Object.assign(contract, updateContractDto);
    return await this.contractRepository.save(contract);
  }

  async updateStatus(id: string, status: ContractStatus): Promise<Contract> {
    const contract = await this.findOne(id);
    contract.status = status;
    return await this.contractRepository.save(contract);
  }

  async activate(id: string): Promise<Contract> {
    return await this.updateStatus(id, ContractStatus.ACTIVE);
  }

  async terminate(id: string): Promise<Contract> {
    return await this.updateStatus(id, ContractStatus.TERMINATED);
  }

  async remove(id: string): Promise<void> {
    const contract = await this.findOne(id);
    await this.contractRepository.remove(contract);
  }

  async checkAndUpdateExpiredContracts(): Promise<number> {
    const now = new Date();
    const result = await this.contractRepository
      .createQueryBuilder()
      .update(Contract)
      .set({ status: ContractStatus.EXPIRED })
      .where('status = :activeStatus', { activeStatus: ContractStatus.ACTIVE })
      .andWhere('endDate < :now', { now })
      .execute();

    return result.affected || 0;
  }
}
