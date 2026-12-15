import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TasksService } from './tasks.service';

interface AuthRequest {
  user: {
    userId: number;
    email: string;
  };
}

@UseGuards(AuthGuard('jwt'))
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Req() req: AuthRequest) {
    return this.tasksService.findAllByUser(req.user.userId);
  }

  @Post()
  create(@Body('title') title: string, @Req() req: AuthRequest) {
    return this.tasksService.create(title, req.user.userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body('isCompleted') isCompleted: boolean, @Req() req: AuthRequest) {
    return this.tasksService.updateStatus(+id, isCompleted, req.user.userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: AuthRequest) {
    return this.tasksService.remove(+id, req.user.userId);
  }
}