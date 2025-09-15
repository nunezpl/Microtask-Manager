import { IsOptional, IsString, MaxLength, IsUrl, IsIn } from 'class-validator';

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    name?: string;

    @IsOptional()
    @IsUrl({ require_protocol: false }, { message: 'avatar debe ser una URL válida' })
    avatar?: string;

    // Solo admin puede cambiar rol (se validará en el service/controller)
    @IsOptional()
    @IsIn(['user', 'admin'])
    role?: 'user' | 'admin';
}
