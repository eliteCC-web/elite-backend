import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Request } from 'express';

// Extender el tipo Request para incluir la propiedad user
interface RequestWithUser extends Request {
  user?: any;
}

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Req() req: RequestWithUser) {
    const userId = req.user?.id;
    return this.userService.findOne(userId);
  }

  /** Un usuario solo puede ver o editar su propia cuenta; el administrador, cualquiera. */
  private esAdmin(req: RequestWithUser) {
    return (req.user?.roles ?? []).some((r: { name: string }) => r.name === 'ADMIN');
  }
  private exigirPropioOAdmin(req: RequestWithUser, id: number) {
    if (!this.esAdmin(req) && req.user?.id !== id) {
      throw new ForbiddenException('You do not have permission to access this resource');
    }
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    this.exigirPropioOAdmin(req, +id);
    return this.userService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Req() req: RequestWithUser) {
    this.exigirPropioOAdmin(req, +id);
    // Solo el administrador cambia roles.
    if (!this.esAdmin(req)) delete (updateUserDto as { roleIds?: number[] }).roleIds;
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }
}
