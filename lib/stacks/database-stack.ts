import { Stack, StackProps, CfnOutput } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { SignupsTable } from '../constructs/tables/signups-table';
import { Config } from '../config';

export interface DatabaseStackProps extends StackProps {
  config: Config;
}

export class DatabaseStack extends Stack {
  public readonly signupsTable: SignupsTable;

  constructor(scope: Construct, id: string, props: DatabaseStackProps) {
    super(scope, id, props);

    // Create the signups table
    this.signupsTable = new SignupsTable(this, 'SignupsTable', {
      tableName: props.config.getResourceName('signups'),
      config: props.config
    });

    // Export important values
    new CfnOutput(this, 'SignupsTableName', {
      value: this.signupsTable.tableName,
      description: 'Name of the signups DynamoDB table',
      exportName: `${props.config.getStackName('signups-table-name')}`
    });

    new CfnOutput(this, 'SignupsTableArn', {
      value: this.signupsTable.tableArn,
      description: 'ARN of the signups DynamoDB table',
      exportName: `${props.config.getStackName('signups-table-arn')}`
    });

    if (this.signupsTable.tableStreamArn) {
      new CfnOutput(this, 'SignupsTableStreamArn', {
        value: this.signupsTable.tableStreamArn,
        description: 'Stream ARN of the signups DynamoDB table',
        exportName: `${props.config.getStackName('signups-table-stream-arn')}`
      });
    }

    // Apply stack-level tags
    const tags = props.config.getTags();
    Object.entries(tags).forEach(([key, value]) => {
      this.tags.setTag(key, value);
    });
  }
}