#!/usr/bin/env node
import 'source-map-support/register';
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib';
import { DatabaseStack } from '../lib/stacks/database-stack';
import { Config } from '../lib/config';

const app = new cdk.App();

// Get environment from context or environment variable
const environment = app.node.tryGetContext('environment') || process.env.ENVIRONMENT || 'dev';
const config = Config.getInstance(environment);

// Set up the CDK environment
const env = {
  account: config.getAccount() || process.env.CDK_DEFAULT_ACCOUNT,
  region: config.getRegion() || process.env.CDK_DEFAULT_REGION
};

// Create the database stack
const databaseStack = new DatabaseStack(app, config.getStackName('database'), {
  config,
  env,
  description: `Forge Database Stack for ${config.getEnvironment()} environment`,
  terminationProtection: config.getEnvironment() === 'prod'
});

// Add tags to the entire app
const tags = config.getTags();
Object.entries(tags).forEach(([key, value]) => {
  cdk.Tags.of(app).add(key, value);
});

// Synthesize the app
app.synth();