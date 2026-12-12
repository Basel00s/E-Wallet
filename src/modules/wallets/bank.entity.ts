import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
} from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
@Entity('banks')
export class Bank {
    @PrimaryGeneratedColumn('uuid')
    id: string
    @Column({ type: 'varchar', length: 50 })
    bank_name: string;
    @Column({ type: 'varchar', length: 50 })
    account_holder_name: string;
    @Column({ type: 'decimal', precision: 19, scale: 4, default: '0.0000' })
    balance: string
    @Column({ type: 'varchar', length: 10 })
    currency: Currency
    @CreateDateColumn()
    created_at: Date
}