import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { DatabaseStack } from '../lib/stacks/database-stack';
import { Config } from '../lib/config';

describe('DatabaseStack', () => {
  let app: cdk.App;
  let config: Config;

  beforeEach(() => {
    app = new cdk.App();
    config = Config.getInstance('dev');
  });

  test('DynamoDB Table Created', () => {
    const stack = new DatabaseStack(app, 'TestDatabaseStack', {
      config
    });

    const template = Template.fromStack(stack);

    // Check that a DynamoDB table is created
    template.hasResourceProperties('AWS::DynamoDB::Table', {
      TableName: 'forge-signups-dev',
      BillingMode: 'PAY_PER_REQUEST',
      KeySchema: [
        { AttributeName: 'email', KeyType: 'HASH' },
        { AttributeName: 'createdAt', KeyType: 'RANGE' }
      ]
    });

    // Check that encryption is enabled
    template.hasResourceProperties('AWS::DynamoDB::Table', {
      SSESpecification: {
        SSEEnabled: true
      }
    });

    // Check that stream is enabled
    template.hasResourceProperties('AWS::DynamoDB::Table', {
      StreamSpecification: {
        StreamViewType: 'NEW_AND_OLD_IMAGES'
      }
    });
  });

  test('Global Secondary Index Created', () => {
    const stack = new DatabaseStack(app, 'TestDatabaseStack', {
      config
    });

    const template = Template.fromStack(stack);

    // Check that GSI is created
    template.hasResourceProperties('AWS::DynamoDB::Table', {
      GlobalSecondaryIndexes: [
        {
          IndexName: 'createdAtIndex',
          KeySchema: [
            { AttributeName: 'pk', KeyType: 'HASH' },
            { AttributeName: 'createdAt', KeyType: 'RANGE' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ]
    });
  });

  test('Production Stack Has Deletion Protection', () => {
    const prodConfig = Config.getInstance('prod');
    const stack = new DatabaseStack(app, 'TestProdDatabaseStack', {
      config: prodConfig
    });

    const template = Template.fromStack(stack);

    // Check that deletion protection is enabled for production
    template.hasResourceProperties('AWS::DynamoDB::Table', {
      DeletionProtectionEnabled: true,
      PointInTimeRecoverySpecification: {
        PointInTimeRecoveryEnabled: true
      }
    });
  });

  test('Stack Outputs Are Exported', () => {
    const stack = new DatabaseStack(app, 'TestDatabaseStack', {
      config
    });

    const template = Template.fromStack(stack);

    // Check that outputs are created
    template.hasOutput('SignupsTableName', {});
    template.hasOutput('SignupsTableArn', {});
    template.hasOutput('SignupsTableStreamArn', {});
  });
});