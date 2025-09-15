import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { TaskStatus } from '../task-status.enum';

export class ChangeStatusDto {
    @IsEnum(TaskStatus)
    status: TaskStatus;

    @IsOptional()
    @IsInt()
    updatedBy?: number;
}
