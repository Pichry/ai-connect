import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

export type JwtPayload = { sub: 'admin'; email: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async login({ email, password }: LoginDto) {
    const adminEmail = this.config.get<string>('ADMIN_EMAIL');
    const adminHash = this.config.get<string>('ADMIN_PASSWORD_HASH');

    if (!adminEmail || !adminHash) {
      throw new InternalServerErrorException(
        'Admin credentials are not configured on the server',
      );
    }

    if (email.toLowerCase() !== adminEmail.toLowerCase()) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const ok = await bcrypt.compare(password, adminHash);
    if (!ok) throw new UnauthorizedException('Invalid email or password');

    const payload: JwtPayload = { sub: 'admin', email: adminEmail };
    const token = await this.jwt.signAsync(payload);
    return { token, email: adminEmail };
  }
}
