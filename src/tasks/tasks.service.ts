import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  // A task belongs to a project, which belongs to an organization, so
  // tenant isolation is enforced by first checking the parent project.
  private async assertProjectInOrg(organizationId: string, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project || project.organizationId !== organizationId) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async findAllForProject(organizationId: string, projectId: string) {
    await this.assertProjectInOrg(organizationId, projectId);
    return this.prisma.task.findMany({ where: { projectId } });
  }

  async create(organizationId: string, projectId: string, dto: CreateTaskDto) {
    await this.assertProjectInOrg(organizationId, projectId);
    return this.prisma.task.create({
      data: { title: dto.title, projectId, assigneeId: dto.assigneeId },
    });
  }

  async updateStatus(
    organizationId: string,
    projectId: string,
    taskId: string,
    dto: UpdateTaskStatusDto,
  ) {
    await this.assertProjectInOrg(organizationId, projectId);
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task || task.projectId !== projectId) {
      throw new NotFoundException('Task not found');
    }
    return this.prisma.task.update({
      where: { id: taskId },
      data: { status: dto.status },
    });
  }
}
