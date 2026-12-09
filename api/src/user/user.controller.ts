import { type UpdateSlugDto, updateSlugSchema } from '@beauty/shared';
import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtGuard } from '../auth/guards';
import type { RequestUser } from '../auth/model';
import { toUserDto, type UserDto } from './dto/user.dto';
import { UserService } from './user.service';

@Controller('user')
@UseGuards(JwtGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  me(@CurrentUser() user: RequestUser): UserDto {
    return toUserDto(user);
  }

  /** Changes the master's public link (`/<slug>`). */
  @Patch('me/slug')
  async updateSlug(
    @CurrentUser() user: RequestUser,
    @Body({ schema: updateSlugSchema }) body: UpdateSlugDto,
  ): Promise<UserDto> {
    return toUserDto(await this.userService.updateSlug(user.id, body.slug));
  }
}
