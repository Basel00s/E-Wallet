import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { NotificationChannel, TransactionType } from '../../common/enums/currency.enum.js';
@Entity('Notification')
export class Notification{
    @PrimaryGeneratedColumn('uuid')
    id:string
    @Column({type:'varchar',length:100})
    type:TransactionType
    @Column({type:'varchar',length:100})
    channel:NotificationChannel
    @Column({type:'varchar',length:50})
    title:string;
    @Column({type:'varchar',length:50})
    message:string;
    @Column({type: 'bit', default: false})
    is_read:boolean
    @CreateDateColumn()
    created_at:Date
}