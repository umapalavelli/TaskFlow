export function validateEnvironment(env = process.env) {
  const missing = [];

  if (!env.MONGO_URI?.trim()) missing.push('MONGO_URI');
  if (!env.JWT_SECRET?.trim()) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    return {
      valid: false,
      message: `Missing required environment variable${missing.length === 1 ? '' : 's'}: ${missing.join(', ')}`
    };
  }

  if (env.JWT_SECRET.trim().length < 32) {
    return {
      valid: false,
      message: 'JWT_SECRET must be at least 32 characters long'
    };
  }

  if (!/^mongodb(\+srv)?:\/\//i.test(env.MONGO_URI.trim())) {
    return {
      valid: false,
      message: 'MONGO_URI must be a valid MongoDB connection URI'
    };
  }

  if (env.PORT !== undefined && env.PORT !== '') {
    const port = Number(env.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return {
        valid: false,
        message: 'PORT must be an integer between 1 and 65535'
      };
    }
  }

  if (env.CLIENT_URL?.trim()) {
    try {
      const clientUrl = new URL(env.CLIENT_URL.trim());
      if (!['http:', 'https:'].includes(clientUrl.protocol)) {
        throw new Error('Unsupported protocol');
      }
    } catch {
      return {
        valid: false,
        message: 'CLIENT_URL must be a valid HTTP or HTTPS URL'
      };
    }
  }

  const smtpKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM'];
  const configuredSmtpKeys = smtpKeys.filter(key => env[key]?.trim());
  if (configuredSmtpKeys.length > 0) {
    const missingSmtpKeys = smtpKeys.filter(key => !env[key]?.trim());
    if (missingSmtpKeys.length > 0) {
      return {
        valid: false,
        message: `Incomplete SMTP configuration; missing: ${missingSmtpKeys.join(', ')}`
      };
    }

    const smtpPort = Number(env.SMTP_PORT);
    if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
      return {
        valid: false,
        message: 'SMTP_PORT must be an integer between 1 and 65535'
      };
    }

    if (!['true', 'false'].includes(env.SMTP_SECURE.toLowerCase())) {
      return {
        valid: false,
        message: 'SMTP_SECURE must be true or false'
      };
    }
  }

  return { valid: true };
}
