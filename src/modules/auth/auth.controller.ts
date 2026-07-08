import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Inject,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { AuthGuard } from '@nestjs/passport';
import { Users } from 'src/entitys/users.entity';
import { GetUser } from './decorators';
import { ChangeStatusDto } from './dto/changeStatus.dto';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }

  @Post('changeStatus')
  changeStatus(@Body() ChangeStatusDto: ChangeStatusDto) {
    return this.authService.changeStatusDto(ChangeStatusDto);
  }

  @Get('renew')
  @UseGuards(AuthGuard())
  renew(@GetUser() user: Users) {
    return this.authService.renewToken(user as any);
  }

  @Get('logout')
  @UseGuards(AuthGuard())
  logout(@GetUser() user: Users) {
    return this.authService.logout(user as any);
  }

  @Get('active-sessions')
  activeSessions() {
    return this.authService.activeSessions();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.authService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAuthDto: UpdateAuthDto) {
    return this.authService.update(+id, updateAuthDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authService.remove(+id);
  }
}
