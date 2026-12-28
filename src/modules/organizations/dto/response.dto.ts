export class RoleSummaryDto {
  id: string;
  name: string;
}

export class MemberUserSummaryDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
}

export class OrganizationMemberDetailDto {
  userId: string;
  role: RoleSummaryDto;
  isDefault: boolean;
  joinedAt: Date;
  user: MemberUserSummaryDto | null;
}

export class UserOrganizationSummaryDto {
  id: string;
  name: string;
  taxId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  role: RoleSummaryDto;
  isDefault: boolean;
  joinedAt: Date;
}

export class OrganizationDetailResponseDto {
  id: string;
  name: string;
  taxId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  members: OrganizationMemberDetailDto[];
}