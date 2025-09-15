import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    email: string;

    @Column({ select: false })
    password: string;

    @Column({ default: 'user' })
    role: 'user' | 'admin';

    @Column({ nullable: true })
    name?: string;

    @CreateDateColumn()
    createdAt: Date;
}
