import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';

@Injectable()
export class TasksService {
  constructor(@InjectRepository(Task) private taskRepo: Repository<Task>) {}

  findAllByUser(userId: number) {
    return this.taskRepo.find({ where: { user: { id: userId } } });
  }

  create(title: string, userId: number) {
    const task = this.taskRepo.create({ title, user: { id: userId } });
    return this.taskRepo.save(task);
  }

  async updateStatus(id: number, isCompleted: boolean, userId: number) {
    const task = await this.taskRepo.findOne({ where: { id, user: { id: userId } } });
    if (!task) throw new NotFoundException('Task tidak ditemukan');
    task.isCompleted = isCompleted;
    return this.taskRepo.save(task);
  }

  async remove(id: number, userId: number) {
    const result = await this.taskRepo.delete({ id, user: { id: userId } });
    if (result.affected === 0) throw new NotFoundException('Task tidak ditemukan');
    return { deleted: true };
  }
}