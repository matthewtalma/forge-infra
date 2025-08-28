import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { RemovalPolicy } from 'aws-cdk-lib';
import { Config } from '../../config';

export interface SignupsTableProps {
  tableName: string;
  config: Config;
}

export class SignupsTable extends Construct {
  public readonly table: dynamodb.Table;

  constructor(scope: Construct, id: string, props: SignupsTableProps) {
    super(scope, id);

    const dynamoConfig = props.config.getDynamoDbConfig();

    this.table = new dynamodb.Table(this, 'Table', {
      tableName: props.tableName,
      partitionKey: {
        name: 'email',
        type: dynamodb.AttributeType.STRING
      },
      billingMode: dynamoConfig.billingMode === 'PAY_PER_REQUEST' 
        ? dynamodb.BillingMode.PAY_PER_REQUEST 
        : dynamodb.BillingMode.PROVISIONED,
      encryption: dynamoConfig.encryption 
        ? dynamodb.TableEncryption.AWS_MANAGED 
        : dynamodb.TableEncryption.DEFAULT,
      pointInTimeRecovery: dynamoConfig.pointInTimeRecovery,
      deletionProtection: dynamoConfig.deletionProtection,
      removalPolicy: props.config.getEnvironment() === 'prod' 
        ? RemovalPolicy.RETAIN 
        : RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'ttl',
      stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES
    });

    // Add Global Secondary Index for querying by date range
    this.table.addGlobalSecondaryIndex({
      indexName: 'createdAtIndex',
      partitionKey: {
        name: 'pk',
        type: dynamodb.AttributeType.STRING
      },
      sortKey: {
        name: 'createdAt',
        type: dynamodb.AttributeType.STRING
      },
      projectionType: dynamodb.ProjectionType.ALL
    });


    // If using provisioned billing, set up auto-scaling
    if (dynamoConfig.billingMode === 'PROVISIONED') {
      const readScaling = this.table.autoScaleReadCapacity({
        minCapacity: 1,
        maxCapacity: 10
      });

      readScaling.scaleOnUtilization({
        targetUtilizationPercent: 75
      });

      const writeScaling = this.table.autoScaleWriteCapacity({
        minCapacity: 1,
        maxCapacity: 10
      });

      writeScaling.scaleOnUtilization({
        targetUtilizationPercent: 75
      });
    }

    // Apply tags
    const tags = props.config.getTags();
    Object.entries(tags).forEach(([key, value]) => {
      this.table.node.addMetadata(key, value);
    });
  }

  public get tableName(): string {
    return this.table.tableName;
  }

  public get tableArn(): string {
    return this.table.tableArn;
  }

  public get tableStreamArn(): string | undefined {
    return this.table.tableStreamArn;
  }
}