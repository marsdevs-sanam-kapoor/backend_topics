import { JwtModuleOptions } from '@nestjs/jwt';

export const getJwtConfig = (): JwtModuleOptions => {
  const expiresInEnv = process.env.JWT_EXPIRES_IN;
  let expiresIn: string | number = '1h';

  if (expiresInEnv) {
    const numericValue = Number(expiresInEnv);
    expiresIn = isNaN(numericValue) ? expiresInEnv : numericValue;
  }

  return {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    signOptions: {
      // @ts-expect-error - expiresIn accepts string | number but TypeScript is strict about StringValue type
      expiresIn,
      issuer: process.env.JWT_ISSUER || 'backend-topics',
      audience: process.env.JWT_AUDIENCE || 'backend-topics-users',
    },
  };
};
