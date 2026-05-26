import { IsIn, IsOptional, IsString } from 'class-validator'

export class ApproveLeaveDto {
  @IsIn(['DaDuyet', 'TuChoi'])
  trangThaiDuyet: 'DaDuyet' | 'TuChoi'

  @IsOptional()
  @IsString()
  ghiChu?: string
}
