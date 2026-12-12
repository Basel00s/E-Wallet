import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
} from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
@Entity('Bank')
export class Bank {
    @PrimaryGeneratedColumn('uuid')
    id: string
    @Column({ type: 'varchar', length: 50 })
    bank_name: string;
    @Column({ type: 'varchar', length: 50 })
    account_holder_name: string;
    @Column({ type: 'decimal' })
    balance: number
    @Column({ type: 'varchar', length: 10 })
    currency: Currency
    @CreateDateColumn()
    created_at: Date
}