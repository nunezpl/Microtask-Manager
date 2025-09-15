import { Injectable, UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

import { User } from 'src/users/user.entity';
import { CreateUserDto } from './dto/create-user.dto/create-user.dto';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private readonly usersRepo: Repository<User>,
        private readonly jwt: JwtService,
    ) { }

    async register(dto: CreateUserDto) {
        const exists = await this.usersRepo.findOne({ where: { email: dto.email } });
        if (exists) throw new ConflictException('Email already registered');

        const password = await bcrypt.hash(dto.password, 10);
        const user = this.usersRepo.create({ email: dto.email, password });
        await this.usersRepo.save(user);

        const token = await this.signToken(user);
        return { user: this.safeUser(user), ...token };
    }

    async validateUser(email: string, plain: string): Promise<User> {
        const user = await this.usersRepo.findOne({ where: { email } });
        if (!user) throw new UnauthorizedException('Invalid credentials');

        const ok = await bcrypt.compare(plain, user.password);
        if (!ok) throw new UnauthorizedException('Invalid credentials');
        return user;
    }

    async login(email: string, password: string) {
        const user = await this.validateUser(email, password);
        const token = await this.signToken(user);
        return { user: this.safeUser(user), ...token };
    }

    async me(userId: number) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');
        return this.safeUser(user);
    }

    private async signToken(user: User) {
        const payload = { sub: user.id, email: user.email, role: user.role };
        const access_token = await this.jwt.signAsync(payload);
        return { access_token };
    }

    private safeUser(user: User) {
        if (!user) return null;
        const { password, ...rest } = user;
        return rest;
    }
}
