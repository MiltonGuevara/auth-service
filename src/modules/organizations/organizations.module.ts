import { Module } from '@nestjs/common';
import { OrganizationsController } from './organizations.controller.js';
import { OrganizationsService } from './organizations.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationMember } from '../auth/entities/organization-member.entity.js';
import { Organization } from '../auth/entities/organization.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationMember, Organization])],
  controllers: [OrganizationsController],
  providers: [OrganizationsService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}     