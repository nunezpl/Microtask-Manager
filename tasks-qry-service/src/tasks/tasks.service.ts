import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { QueryTasksDto } from './dto/query-tasks.dto';

@Injectable()
export class TasksService {
    constructor(@InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>) { }

    // Upsert para cualquier evento de creación/actualización/asignación/estado
    async upsertFromEvent(payload: any) {
        const id = payload.id || payload._id; // por si llega con _id
        const doc = {
            title: payload.title,
            description: payload.description,
            dueDate: payload.dueDate ? new Date(payload.dueDate) : undefined,
            status: payload.status,
            assignees: payload.assignees ?? [],
            createdBy: payload.createdBy,
            updatedBy: payload.updatedBy,
            createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
            updatedAt: payload.updatedAt ? new Date(payload.updatedAt) : new Date(),
        };
        await this.taskModel.updateOne({ _id: id }, { $set: doc }, { upsert: true }).exec();
    }

    async removeFromEvent(id: string) {
        const _id = new Types.ObjectId(id);
        await this.taskModel.deleteOne({ _id: id }).exec();
    }

    // Consultas
    async findAll(q: QueryTasksDto) {
        const filter: FilterQuery<TaskDocument> = {};
        if (q.status) filter.status = q.status;
        if (q.assignee !== undefined) filter.assignees = q.assignee;

        if (q.dueFrom || q.dueTo) {
            filter.dueDate = {};
            if (q.dueFrom) filter.dueDate.$gte = new Date(q.dueFrom);
            if (q.dueTo) filter.dueDate.$lte = new Date(q.dueTo);
        }

        const page = Math.max(1, q.page || 1);
        const limit = Math.max(1, Math.min(q.limit || 20, 100));
        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            this.taskModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean({ virtuals: true }).exec(),
            this.taskModel.countDocuments(filter).exec(),
        ]);

        return {
            page,
            limit,
            total,
            items, // cada item trae virtual id y no trae _id ni __v
        };
    }

    async findOne(id: string) {
        return this.taskModel.findById(id).lean({ virtuals: true }).exec();
    }
}
