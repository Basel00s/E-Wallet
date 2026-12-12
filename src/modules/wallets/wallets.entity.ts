import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
@Entity('wallets')
export class Wallet{
    @PrimaryGeneratedColumn('uuid')
    id:string;
    @Column({ type: 'decimal', precision: 19, scale: 4, default: '0.0000' })
    balance:string
    @Column({type:'varchar',length:10})
    currency:Currency
    @CreateDateColumn()
    created_at:Date
    @UpdateDateColumn()
    updated_at:Date
    
    
}