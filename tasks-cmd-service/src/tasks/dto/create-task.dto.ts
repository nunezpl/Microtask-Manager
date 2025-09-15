import { IsArray, IsDateString, IsInt, IsOptional, IsString, MinLength, ArrayUnique } from 'class-validator';

export class CreateTaskDto {
    @IsString()
    @MinLength(3)
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsDateString()
    dueDate?: string;

    @IsOptional()
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    assignees?: number[];
}
