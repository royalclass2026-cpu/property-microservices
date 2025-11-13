import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum ContractStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  TERMINATED = 'terminated',
  PENDING = 'pending',
}

@Entity('contracts')
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  propertyId: string;

  @Column()
  tenantId: string;

  @Column()
  landlordId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  monthlyRent: number;

  @Column('decimal', { precision: 10, scale: 2 })
  securityDeposit: number;

  @Column('date')
  startDate: Date;

  @Column('date')
  endDate: Date;

  @Column({
    type: 'enum',
    enum: ContractStatus,
    default: ContractStatus.DRAFT,
  })
  status: ContractStatus;

  @Column('text', { nullable: true })
  terms: string;

  @Column('text', { nullable: true })
  specialConditions: string;

  @Column({ default: true })
  autoRenew: boolean;

  @Column({ nullable: true })
  renewalPeriodMonths: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
