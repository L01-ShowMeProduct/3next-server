import { Installation, PrivateStore } from '../shared/installation';
import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  controllers: [TasksController],
  providers: [PrivateStore, Installation, TasksService],
  exports: [TasksService, Installation],
})
export class TasksModule {}

