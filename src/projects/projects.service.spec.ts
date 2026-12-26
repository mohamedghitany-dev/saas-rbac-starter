import { NotFoundException } from '@nestjs/common';
import { ProjectsService } from './projects.service';

function makePrismaStub(project: { id: string; organizationId: string } | null) {
  return {
    project: {
      findUnique: jest.fn().mockResolvedValue(project),
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  } as any;
}

describe('ProjectsService (tenant isolation)', () => {
  it('returns the project when it belongs to the caller organization', async () => {
    const prisma = makePrismaStub({ id: 'p1', organizationId: 'org-a' });
    const service = new ProjectsService(prisma);

    await expect(service.findOne('org-a', 'p1')).resolves.toMatchObject({
      id: 'p1',
    });
  });

  it('throws NotFoundException when the project belongs to another organization', async () => {
    const prisma = makePrismaStub({ id: 'p1', organizationId: 'org-b' });
    const service = new ProjectsService(prisma);

    await expect(service.findOne('org-a', 'p1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws NotFoundException when the project does not exist', async () => {
    const prisma = makePrismaStub(null);
    const service = new ProjectsService(prisma);

    await expect(service.findOne('org-a', 'missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
