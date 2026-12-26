import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../common/current-user.decorator';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto';

@Controller('projects/:projectId/tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Param('projectId') projectId: string,
  ) {
    return this.tasksService.findAllForProject(user.organizationId, projectId);
  }

  @Post()
  @Roles('OWNER', 'MEMBER')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('projectId') projectId: string,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(user.organizationId, projectId, dto);
  }

  // Updating status is deliberately open to MEMBER too (not just OWNER) —
  // moving a task across a board is day-to-day work, not an admin action.
  @Patch(':taskId/status')
  @Roles('OWNER', 'MEMBER')
  updateStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('projectId') projectId: string,
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskStatusDto,
  ) {
    return this.tasksService.updateStatus(
      user.organizationId,
      projectId,
      taskId,
      dto,
    );
  }
}
