# Forge Infrastructure

AWS CDK infrastructure for the Forge project.

## Overview

This CDK project sets up the AWS infrastructure for Forge, including:
- DynamoDB table for storing email signups

## Prerequisites

- Node.js 18.x or later
- AWS CLI configured with appropriate credentials
- AWS CDK CLI (`npm install -g aws-cdk`)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Bootstrap CDK (first time only):
```bash
npm run bootstrap
```

## Project Structure

```
infra/
├── bin/                    # CDK app entry points
│   └── forge-infra.ts     # Main CDK app
├── lib/                    # CDK stack definitions
│   ├── stacks/            # Stack definitions
│   │   └── database-stack.ts
│   ├── constructs/        # Reusable constructs
│   │   └── tables/
│   │       └── signups-table.ts
│   └── config/            # Environment configurations
│       ├── index.ts
│       └── environments.ts
├── dist/                  # Built TypeScript files
└── test/                  # Unit tests
```

## Deployment

### Development Environment
```bash
npm run deploy:dev
```

### Staging Environment
```bash
npm run deploy:staging
```

### Production Environment
```bash
npm run deploy:prod
```

## Available Commands

- `npm run build` - Compile TypeScript to JavaScript
- `npm run watch` - Watch for changes and compile
- `npm run test` - Run unit tests
- `npm run synth` - Synthesize CloudFormation templates
- `npm run diff` - Compare deployed stack with current state
- `npm run deploy:dev` - Deploy to development environment
- `npm run deploy:staging` - Deploy to staging environment
- `npm run deploy:prod` - Deploy to production environment (requires approval)
- `npm run destroy:dev` - Destroy development environment stack

## Environment Configuration

The infrastructure supports three environments:
- `dev` - Development environment
- `staging` - Staging environment  
- `prod` - Production environment

Each environment has different configurations:

### Development
- DynamoDB: Pay-per-request billing, no backup
- Deletion protection: Disabled
- Resources can be destroyed

### Staging
- DynamoDB: Pay-per-request billing, point-in-time recovery enabled
- Deletion protection: Disabled
- Resources can be destroyed

### Production
- DynamoDB: Pay-per-request billing, point-in-time recovery enabled
- Deletion protection: Enabled
- Resources retained on stack deletion
- Manual approval required for deployments


## DynamoDB Table Schema

### Signups Table
- **Table Name**: `forge-signups-{environment}`
- **Partition Key**: `email` (String)
- **Sort Key**: `createdAt` (String)
- **TTL Attribute**: `ttl` (Number)
- **Stream**: NEW_AND_OLD_IMAGES

### Global Secondary Indexes
- **createdAtIndex**
  - Partition Key: `pk` (String)
  - Sort Key: `createdAt` (String)
  
### Local Secondary Indexes
- **emailStatusIndex**
  - Sort Key: `status` (String)

## Testing

Run unit tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## Useful CDK Commands

- `cdk diff` - Compare deployed stack with current state
- `cdk synth` - Synthesize CloudFormation template
- `cdk deploy` - Deploy stack to AWS
- `cdk destroy` - Remove stack from AWS
- `cdk list` - List all stacks in the app
- `cdk doctor` - Check CDK project for potential issues

## Security Considerations

- All DynamoDB tables have encryption at rest enabled
- Production environment has deletion protection enabled
- Point-in-time recovery enabled for staging and production
- IAM roles follow least privilege principle
- All resources are tagged for cost tracking and compliance

## Cost Optimization

- DynamoDB uses pay-per-request billing mode
- Auto-scaling configured for provisioned capacity (if enabled)
- Development environment has minimal retention and backup settings

## Troubleshooting

### Bootstrap Error
If you see an error about CDK bootstrap, run:
```bash
npx cdk bootstrap aws://ACCOUNT-ID/REGION
```

### Deployment Fails
1. Check AWS credentials: `aws sts get-caller-identity`
2. Verify the target region is correct
3. Check CloudFormation console for detailed error messages

### Permission Errors
Ensure your AWS IAM user/role has permissions to:
- Create/modify DynamoDB tables
- Create/modify IAM roles
- Create/modify CloudFormation stacks