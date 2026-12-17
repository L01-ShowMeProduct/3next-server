import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsInt, IsISO8601, IsNotEmpty, IsOptional, IsString,
  Max, MaxLength, Min, ValidateNested,
} from 'class-validator';

/** Changes the user made to one draft on the review screen before saving it. */
export class DraftEditDto {
  @ApiProperty({ example: 'uuid-draft-1', description: 'Id of the draft being edited; must also be in selectedIds' })
  @IsString()
  id: string;

  @ApiPropertyOptional({ example: 'Họp nhóm đồ án' })
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(1000)
  title?: string;

  @ApiPropertyOptional({
    example: '2026-12-14T02:00:00.000Z',
    nullable: true,
    description: 'ISO 8601 with Z or an offset; null removes the deadline',
  })
  @IsOptional() @IsISO8601()
  due?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional() @IsBoolean()
  hasTime?: boolean;

  @ApiPropertyOptional({ enum: ['high', 'medium', 'low'] })
  @IsOptional() @IsEnum(['high', 'medium', 'low'])
  priority?: 'high' | 'medium' | 'low';

  @ApiPropertyOptional({ example: 60, nullable: true })
  @IsOptional() @IsInt() @Min(1) @Max(1440)
  minutes?: number | null;
}

export class ConfirmCaptureDto {
  @ApiProperty({
    type: [String],
    example: ['uuid-draft-1', 'uuid-draft-2'],
    description: 'Danh sách id của các draft muốn lưu thành task. Truyền mảng rỗng [] để huỷ toàn bộ.',
  })
  @IsArray() @IsString({ each: true })
  selectedIds: string[];

  @ApiPropertyOptional({
    type: [DraftEditDto],
    description:
      'Các thay đổi người dùng đã sửa trên bản nháp (tên, hạn, ưu tiên). Chỉ cần gửi trường đã đổi. ' +
      'Bỏ trống để lưu đúng như AI đã tách.',
  })
  @IsOptional() @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => DraftEditDto)
  edits?: DraftEditDto[];
}
