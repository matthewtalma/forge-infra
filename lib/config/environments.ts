export enum Environment {
  DEV = 'dev',
  STAGING = 'staging',
  PROD = 'prod'
}

export interface EnvironmentConfig {
  environment: Environment;
  region: string;
  account?: string;
  domainName?: string;
  tags: {
    Environment: string;
    Project: string;
    ManagedBy: string;
    [key: string]: string;
  };
  dynamodb: {
    billingMode: 'PAY_PER_REQUEST' | 'PROVISIONED';
    pointInTimeRecovery: boolean;
    deletionProtection: boolean;
    encryption: boolean;
  };
}

const baseConfig = {
  project: 'Forge',
  managedBy: 'CDK',
  dynamodb: {
    encryption: true
  }
};

export const environments: Record<Environment, EnvironmentConfig> = {
  [Environment.DEV]: {
    environment: Environment.DEV,
    region: 'us-east-1',
    tags: {
      Environment: 'Development',
      Project: baseConfig.project,
      ManagedBy: baseConfig.managedBy
    },
    dynamodb: {
      billingMode: 'PAY_PER_REQUEST',
      pointInTimeRecovery: false,
      deletionProtection: false,
      encryption: baseConfig.dynamodb.encryption
    }
  },
  [Environment.STAGING]: {
    environment: Environment.STAGING,
    region: 'us-east-1',
    tags: {
      Environment: 'Staging',
      Project: baseConfig.project,
      ManagedBy: baseConfig.managedBy
    },
    dynamodb: {
      billingMode: 'PAY_PER_REQUEST',
      pointInTimeRecovery: true,
      deletionProtection: false,
      encryption: baseConfig.dynamodb.encryption
    }
  },
  [Environment.PROD]: {
    environment: Environment.PROD,
    region: 'us-east-1',
    tags: {
      Environment: 'Production',
      Project: baseConfig.project,
      ManagedBy: baseConfig.managedBy
    },
    dynamodb: {
      billingMode: 'PAY_PER_REQUEST',
      pointInTimeRecovery: true,
      deletionProtection: true,
      encryption: baseConfig.dynamodb.encryption
    }
  }
};