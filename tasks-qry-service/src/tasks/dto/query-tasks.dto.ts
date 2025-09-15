import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { TaskStatus } from '../task-status.enum';
import { Type } from 'class-transformer';

export class QueryTasksDto {
    @IsOptional()
    @IsEnum(TaskStatus)
    status?: TaskStatus;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    assignee?: number;

    @IsOptional()
    @IsString()
    dueFrom?: string; // ISO date

    @IsOptional()
    @IsString()
    dueTo?: string;   // ISO date

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    page?: number;    // default 1

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    limit?: number;   // default 20
}
