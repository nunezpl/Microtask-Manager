import { IsArray, IsInt, ArrayNotEmpty, ArrayUnique, IsOptional } from 'class-validator';

export class AssignTaskDto {
    @ArrayNotEmpty()
    @ArrayUnique()
    @IsInt({ each: true })
    assignees: number[];

    @IsOptional()
    @IsInt()
    updatedBy?: number;
}
