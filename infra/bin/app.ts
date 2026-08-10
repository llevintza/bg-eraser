#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { NetworkStack } from "../lib/network-stack";
import { DataStack } from "../lib/data-stack";
import { MailStack } from "../lib/mail-stack";
import { WorkersStack } from "../lib/workers-stack";
import { AppStack } from "../lib/app-stack";

const app = new cdk.App();
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION ?? "us-east-1",
};

const network = new NetworkStack(app, "BgEraserNetwork", { env });
const data = new DataStack(app, "BgEraserData", {
  env,
  vpc: network.vpc,
});
const mail = new MailStack(app, "BgEraserMail", {
  env,
  // Set -c domainName=example.com when you have a verified domain
  domainName: app.node.tryGetContext("domainName"),
});
const workers = new WorkersStack(app, "BgEraserWorkers", {
  env,
  vpc: network.vpc,
  databaseSecret: data.dbSecret,
  evidenceBucket: data.evidenceBucket,
  inboundBucket: mail.inboundBucket,
  databaseName: data.databaseName,
});
new AppStack(app, "BgEraserApp", {
  env,
  vpc: network.vpc,
  databaseSecret: data.dbSecret,
  evidenceBucket: data.evidenceBucket,
  emailQueue: workers.emailQueue,
  formQueue: workers.formQueue,
  fromEmail: mail.fromEmail,
  databaseName: data.databaseName,
});
