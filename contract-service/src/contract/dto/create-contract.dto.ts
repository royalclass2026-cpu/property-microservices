import { ContractStatus } from '../contract.entity';

export class CreateContractDto {
  propertyId: string;
  tenantId: string;
  landlordId: string;
  monthlyRent: number;
  securityDeposit: number;
  startDate: Date;
  endDate: Date;
  status?: ContractStatus;
  terms?: string;
  specialConditions?: string;
  autoRenew?: boolean;
  renewalPeriodMonths?: number;
}
