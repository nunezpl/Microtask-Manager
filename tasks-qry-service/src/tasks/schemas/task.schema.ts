import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { TaskStatus } from '../task-status.enum';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ timestamps: true })
export class Task {
    @Prop({ required: true, trim: true })
    title: string;

    @Prop({ trim: true })
    description?: string;

    @Prop()
    dueDate?: Date;

    @Prop({ type: String, enum: Object.values(TaskStatus), default: TaskStatus.TODO })
    status: TaskStatus;

    @Prop({ type: [Number], default: [] })
    assignees: number[];

    @Prop({ required: true })
    createdBy: number;

    @Prop()
    updatedBy?: number;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

TaskSchema.index({ status: 1 });
TaskSchema.index({ assignees: 1 });
TaskSchema.index({ dueDate: 1 });

TaskSchema.virtual('id').get(function (this: any) {
    return this._id?.toString();
});

TaskSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: any) => { delete ret._id; },
});
TaskSchema.set('toObject', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: any) => { delete ret._id; },
});
