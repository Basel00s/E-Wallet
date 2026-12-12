import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
@Entity('Users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id:string;
    @Column({type:'varchar',length:50})
    first_name:string;
    @Column({type:'varchar',length:50})
    last_name:string;
    @Column({type:'varchar',unique:true})
    email:string;
    @Column({type:'varchar',unique:true})
    phone:string
    @Column({type:'varchar',length:100})
    password_hash:string;
    @Column({type:'varchar',length:100})
    address:string;
    @Column({type:'date'})
    date_of_birth:string;
    @CreateDateColumn()
    created_at:Date
    @UpdateDateColumn()
    updated_at:Date


}