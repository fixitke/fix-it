import { Status } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateStatusDto {
  @IsEnum(Status, {
    message: 'Status must be OPEN, IN_PROGRESS or RESOLVED',
  })
  status: Status;
}
