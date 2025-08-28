import { Environment, EnvironmentConfig, environments } from './environments';

export class Config {
  private static instance: Config;
  private currentEnvironment: Environment;
  private config: EnvironmentConfig;

  private constructor(environment: string) {
    this.currentEnvironment = this.validateEnvironment(environment);
    this.config = environments[this.currentEnvironment];
  }

  private validateEnvironment(env: string): Environment {
    const validEnvironment = Object.values(Environment).find(
      e => e === env.toLowerCase()
    );

    if (!validEnvironment) {
      throw new Error(
        `Invalid environment: ${env}. Valid environments are: ${Object.values(Environment).join(', ')}`
      );
    }

    return validEnvironment;
  }

  public static getInstance(environment?: string): Config {
    if (!Config.instance) {
      const env = environment || process.env.ENVIRONMENT || Environment.DEV;
      Config.instance = new Config(env);
    }
    return Config.instance;
  }

  public getConfig(): EnvironmentConfig {
    return this.config;
  }

  public getEnvironment(): Environment {
    return this.currentEnvironment;
  }

  public getStackName(baseName: string): string {
    return `forge-${baseName}-${this.currentEnvironment}`;
  }

  public getResourceName(baseName: string): string {
    return `forge-${baseName}-${this.currentEnvironment}`;
  }

  public getTags(): { [key: string]: string } {
    return this.config.tags;
  }

  public getDynamoDbConfig() {
    return this.config.dynamodb;
  }

  public getRegion(): string {
    return this.config.region;
  }

  public getAccount(): string | undefined {
    return this.config.account;
  }
}

export { Environment, EnvironmentConfig } from './environments';