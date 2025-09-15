import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Task, TaskDocument } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { TaskEventsPublisher } from './events/task-events.publisher';

@Injectable()
export class TasksService {
    constructor(
        @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
        private readonly publisher: TaskEventsPublisher,
    ) { }

    async create(dto: CreateTaskDto, userId: number) {
        const doc = new this.taskModel({
            title: dto.title,
            description: dto.description,
            dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
            assignees: dto.assignees ?? [],
            createdBy: userId,
            updatedBy: userId,
        });
        const saved = await doc.save();
        const json = saved.toJSON(); // usa virtual id
        this.publisher.taskCreated(json);
        return json;
    }

    async update(id: string, dto: UpdateTaskDto, userId: number) {
        const task = await this.taskModel.findById(id);
        if (!task) throw new NotFoundException('Task not found');

        if (dto.title !== undefined) task.title = dto.title;
        if (dto.description !== undefined) task.description = dto.description;
        if (dto.dueDate !== undefined) task.dueDate = dto.dueDate ? new Date(dto.dueDate) : undefined;
        if (dto.assignees !== undefined) task.assignees = dto.assignees;

        task.updatedBy = userId;

        const saved = await task.save();
        const json = saved.toJSON();
        this.publisher.taskUpdated(json);
        return json;
    }

    async assign(id: string, dto: AssignTaskDto, userId: number) {
        const task = await this.taskModel.findById(id);
        if (!task) throw new NotFoundException('Task not found');

        const set = new Set([...(task.assignees ?? []), ...dto.assignees]);
        task.assignees = [...set];
        task.updatedBy = userId;

        const saved = await task.save();
        const json = saved.toJSON();
        this.publisher.taskAssigned(json);
        return json;
    }

    async changeStatus(id: string, dto: ChangeStatusDto, userId: number) {
        const task = await this.taskModel.findById(id);
        if (!task) throw new NotFoundException('Task not found');

        task.status = dto.status;
        task.updatedBy = userId;

        const saved = await task.save();
        const json = saved.toJSON();
        this.publisher.taskStatusChanged(json);
        return json;
    }

    async remove(id: string, userId: number) {
        const res = await this.taskModel.findByIdAndDelete(id);
        if (!res) throw new NotFoundException('Task not found');
        this.publisher.taskDeleted(id);
        return { id, deletedBy: userId };
    }
}
