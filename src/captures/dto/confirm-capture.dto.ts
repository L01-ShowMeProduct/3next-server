import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsNotEmpty, IsString, MaxLength, ValidateIf, ValidateNested } from 'class-validator';
import type { Priority } from '../../shared/types';

export class DraftEditDto {
  @ApiProperty()
  @IsString() @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString() @IsNotEmpty() @MaxLength(1000)
  title: string;

  @ApiProperty({ type: String, nullable: true })
  @ValidateIf((_, value) => value !== null)
  @IsString()
  due: string | null;

  @ApiProperty()
  @IsBoolean()
  hasTime: boolean;

  @ApiProperty({ enum: ['low', 'medium', 'high'] })
  @IsIn(['low', 'medium', 'high'])
  priority: Priority;
}

export class ConfirmCaptureDto {
  @ApiProperty({
    type: [String],
    example: ['uuid-draft-1', 'uuid-draft-2'],
    description: 'Danh sách id của các draft muốn lưu thành task. Truyền mảng rỗng [] để huỷ toàn bộ.',
  })
  @IsArray() @IsString({ each: true })
  selectedIds: string[];

  @ApiPropertyOptional({ type: [DraftEditDto] })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => DraftEditDto)
  edits?: DraftEditDto[];
}

