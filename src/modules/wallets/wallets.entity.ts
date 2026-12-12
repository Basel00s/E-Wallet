import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
@Entity('Wallet')
export class Wallet{
    @PrimaryGeneratedColumn('uuid')
    id:string;
    @Column({type:'decimal'})
    balance:number
    @Column({type:'varchar',length:10})
    currency:Currency
    @CreateDateColumn()
    created_at:Date
    @UpdateDateColumn()
    updated_at:Date
    
    
}