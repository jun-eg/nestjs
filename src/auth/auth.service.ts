import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { CredentialsDto } from './dto/credentials.dto';
import { JwtPayload } from '../types/jwtPayload';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaServise: PrismaService,
    private readonly jwtServise: JwtService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const { name, email, password, status } = createUserDto;

    const hashedPassword = await bcrypt.hash(password, 10);

    return await this.prismaServise.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        status,
      },
    });
  }
  async signIn(CredentialsDto: CredentialsDto): Promise<{ token: string }> {
    const { email, password } = CredentialsDto;
    const user = await this.prismaServise.user.findUnique({
      where: {
        email,
      },
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      const payload: JwtPayload = {
        sub: user.id,
        username: user.name,
        status: user.status,
      };
      const token = this.jwtServise.sign(payload);
      return { token };
    }

    throw new UnauthorizedException();
  }
}
