import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { Currency } from '../../common/enums/currency.enum.js';
import {TransactionStatus} from  '../../common/enums/currency.enum.js';
import { TransactionType } from '../../common/enums/currency.enum.js';
@Entity('transactions')
export class Transaction{
    @PrimaryGeneratedColumn('uuid')
    id:string
    @Column({type:'varchar',length:50,unique:true})
    reference_code:string
    @Column({type:'varchar',length:100})
    type:TransactionType
    @Column({type:'varchar',length:100})
    status:TransactionStatus
    @Column({type:'decimal',precision:19,scale:4})
    amount:string
    @Column({type:'varchar',length:100})
    currency:Currency
    @CreateDateColumn()
    created_at:Date

}