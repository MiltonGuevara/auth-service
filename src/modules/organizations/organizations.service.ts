import { Injectable } from '@nestjs/common';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { OrganizationMember } from '../auth/entities/organization-member.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class OrganizationsService {

constructor(
    @InjectRepository(OrganizationMember)
    private readonly memberRepo: Repository<OrganizationMember>,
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

  async findOne(userId: string, organizationId: string) {
    return { id: organizationId, name: 'Organización de prueba' };
  }

  async update(userId: string, organizationId: string, dto: UpdateOrganizationDto) {
    return { id: organizationId, ...dto };
  }
}