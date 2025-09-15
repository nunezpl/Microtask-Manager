import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasks: TasksService) { }

    @Get()
    list(@Query() q: QueryTasksDto) {
        return this.tasks.findAll(q);
    }

    @Get(':id')
    get(@Param('id') id: string) {
        return this.tasks.findOne(id);
    }
}
