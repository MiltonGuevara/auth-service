import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { OrganizationMember } from '../auth/entities/organization-member.entity.js';
import { Repository } from 'typeorm';
import { Organization } from '../auth/entities/organization.entity.js';

@Injectable()
export class OrganizationsService {

constructor(
    @InjectRepository(OrganizationMember)
    private readonly memberRepo: Repository<OrganizationMember>,
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
  ) {}

  async create(userId: string, dto: CreateOrganizationDto) {
    // Aquí puedes agregar tu lógica con SQL nativo o TypeORM
    return {
      message: 'Organización creada con éxito',
      ownerId: userId,
      ...dto,
    };
  }

  async findAllByUser(userId: string) {

    const members = await this.memberRepo.find({
    where: { userId },
    relations: {
      organization: true,
      role: true,
    },
    order: {
      isDefault: 'DESC',
      joinedAt: 'ASC',
    },
  });

  return members.map((member) => ({
    ...member.organization,
    role: member.role,
    isDefault: member.isDefault,
    joinedAt: member.joinedAt,
  }));
    //return [];
  }


  /*async findOne(userId: string, organizationId: string) {
    const member = await this.memberRepo.findOne({
      where: {
        userId,
        organizationId,
      },
      relations: {
        organization: true,
        role: true,
      },
    });

    if (!member) {
      // Verifica si la organización existe para distinguir 404 vs 403
      const exists = await this.orgRepo.exists({ where: { id: organizationId } });
      if (!exists) {
        throw new NotFoundException('Organización no encontrada');
      }
      throw new ForbiddenException('No tienes acceso a esta organización');
    }

    return {
      ...member.organization,
      role: member.role,
      isDefault: member.isDefault,
      joinedAt: member.joinedAt,
    };
  }
    */

  async update(userId: string, organizationId: string, dto: UpdateOrganizationDto) {
    return { id: organizationId, ...dto };
  } 

    async findOne(organizationId: string) {
  const organization = await this.orgRepo.findOne({
    where: { id: organizationId },
  });

  if (!organization) {
    throw new NotFoundException('Organización no encontrada');
  }

  const members = await this.memberRepo.find({
    where: { organizationId },
    relations: {
      user: true,
      role: true,
    },
    order: {
      isDefault: 'DESC',
      joinedAt: 'ASC',
    },
  });

  return {
    ...organization,
    members: members.map((m) => ({
      userId: m.userId,
      role: m.role,
      isDefault: m.isDefault,
      joinedAt: m.joinedAt,
      user: m.user
        ? {
            id: m.user.id,
            email: m.user.email,
            firstName: m.user.firstName,
            lastName: m.user.lastName,
            isActive: m.user.isActive,
          }
        : null,
    })),
  };
}
} 