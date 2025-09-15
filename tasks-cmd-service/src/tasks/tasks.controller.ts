import { Body, Controller, Delete, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasks: TasksService) { }

    @Post()
    create(@Req() req: any, @Body() dto: CreateTaskDto) {
        const userId = req.user.sub;
        return this.tasks.create(dto, userId);
    }

    @Patch(':id')
    update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
        const userId = req.user.sub;
        return this.tasks.update(id, dto, userId);
    }

    @Post(':id/assign')
    assign(@Req() req: any, @Param('id') id: string, @Body() dto: AssignTaskDto) {
        const userId = req.user.sub;
        return this.tasks.assign(id, dto, userId);
    }

    @Post(':id/status')
    changeStatus(@Req() req: any, @Param('id') id: string, @Body() dto: ChangeStatusDto) {
        const userId = req.user.sub;
        return this.tasks.changeStatus(id, dto, userId);
    }

    @Delete(':id')
    remove(@Req() req: any, @Param('id') id: string) {
        const userId = req.user.sub; // si quieres auditar quién elimina
        return this.tasks.remove(id, userId);
    }
}
