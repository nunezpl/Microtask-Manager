import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { User } from './user.entity/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(@InjectRepository(User) private readonly users: Repository<User>) { }

    // Listado simple con paginación
    async findAll(page = 1, limit = 20) {
        const take = Math.max(1, Math.min(limit, 100));
        const skip = (Math.max(1, page) - 1) * take;

        const [items, total] = await this.users.findAndCount({
            select: ['id', 'email', 'role', 'name', 'avatar', 'createdAt'],
            order: { createdAt: 'DESC' },
            skip,
            take,
        });

        return { page, limit: take, total, items };
    }

    async findOne(id: number) {
        const user = await this.users.findOne({
            where: { id } as FindOptionsWhere<User>,
            select: ['id', 'email', 'role', 'name', 'avatar', 'createdAt'],
        });
        if (!user) throw new NotFoundException('User not found');
        return user;
    }

    async update(id: number, dto: UpdateUserDto, requester: { sub: number; role: string }) {
        const user = await this.users.findOne({ where: { id } as FindOptionsWhere<User> });
        if (!user) throw new NotFoundException('User not found');

        // Regla: solo el dueño puede editar su perfil; cambiar 'role' solo admin
        const isOwner = requester.sub === id;
        const isAdmin = requester.role === 'admin';

        if (!isOwner && !isAdmin) {
            throw new ForbiddenException('You can only update your own profile');
        }

        if (dto.role && !isAdmin) {
            throw new ForbiddenException('Only admin can change role');
        }

        if (dto.name !== undefined) user.name = dto.name;
        if (dto.avatar !== undefined) user.avatar = dto.avatar;
        if (dto.role !== undefined) user.role = dto.role;

        await this.users.save(user);

        // Retornar seguro (sin password)
        const { password, ...safe } = user;
        return safe;
    }
}
