import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  // Every read is scoped to the caller's organization, so tenants can
  // never see each other's data even if they guess another project's id.
  findAll(organizationId: string) {
    return this.prisma.project.findMany({ where: { organizationId } });
  }

  async findOne(organizationId: string, id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project || project.organizationId !== organizationId) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  create(organizationId: string, dto: CreateProjectDto) {
    return this.prisma.project.create({
      data: { name: dto.name, organizationId },
    });
  }

  async remove(organizationId: string, id: string) {
    const project = await this.findOne(organizationId, id);
    return this.prisma.project.delete({ where: { id: project.id } });
  }
}
