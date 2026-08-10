import * as path from "node:path";
import * as cdk from "aws-cdk-lib";
import * as ec2 from "aws-cdk-lib/aws-ec2";
import * as ecs from "aws-cdk-lib/aws-ecs";
import * as events from "aws-cdk-lib/aws-events";
import * as eventsTargets from "aws-cdk-lib/aws-events-targets";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3n from "aws-cdk-lib/aws-s3-notifications";
import * as secretsmanager from "aws-cdk-lib/aws-secretsmanager";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import { Construct } from "constructs";

export interface WorkersStackProps extends cdk.StackProps {
  vpc: ec2.Vpc;
  databaseSecret: secretsmanager.ISecret;
  evidenceBucket: s3.IBucket;
  inboundBucket: s3.IBucket;
  databaseName: string;
}

export class WorkersStack extends cdk.Stack {
  readonly emailQueue: sqs.Queue;
  readonly formQueue: sqs.Queue;

  constructor(scope: Construct, id: string, props: WorkersStackProps) {
    super(scope, id, props);

    const workersRoot = path.join(__dirname, "..", "..", "packages", "workers");

    this.emailQueue = new sqs.Queue(this, "EmailRemovals", {
      visibilityTimeout: cdk.Duration.minutes(2),
      retentionPeriod: cdk.Duration.days(7),
    });

    this.formQueue = new sqs.Queue(this, "FormRemovals", {
      visibilityTimeout: cdk.Duration.minutes(15),
      retentionPeriod: cdk.Duration.days(7),
    });

    const commonEnv = {
      AWS_NODEJS_CONNECTION_REUSING_ENABLED: "1",
      MOCK_WORKERS: "false",
      EVIDENCE_BUCKET: props.evidenceBucket.bucketName,
      EMAIL_REMOVALS_QUEUE_URL: this.emailQueue.queueUrl,
      FORM_REMOVALS_QUEUE_URL: this.formQueue.queueUrl,
      DATABASE_NAME: props.databaseName,
    };

    const emailFn = new NodejsFunction(this, "EmailWorker", {
      entry: path.join(workersRoot, "src", "email-handler.ts"),
      handler: "handler",
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.minutes(1),
      memorySize: 512,
      vpc: props.vpc,
      environment: {
        ...commonEnv,
        // DATABASE_URL and PII_ENCRYPTION_KEY injected via secret in real ops; placeholder for synth
        DATABASE_URL: "postgresql://placeholder",
        PII_ENCRYPTION_KEY: "replace-me",
        SES_FROM_EMAIL: "removals@example.com",
      },
      bundling: {
        minify: true,
        sourceMap: true,
        target: "node20",
        externalModules: ["@prisma/client", "playwright"],
      },
    });
    this.emailQueue.grantConsumeMessages(emailFn);
    props.evidenceBucket.grantReadWrite(emailFn);
    emailFn.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["ses:SendEmail", "ses:SendRawEmail"],
        resources: ["*"],
      }),
    );
    emailFn.addEventSource(new lambdaEventSources.SqsEventSource(this.emailQueue, { batchSize: 1 }));

    const recurrenceFn = new NodejsFunction(this, "RecurrenceWorker", {
      entry: path.join(workersRoot, "src", "recurrence-handler.ts"),
      handler: "handler",
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.minutes(2),
      memorySize: 512,
      vpc: props.vpc,
      environment: {
        ...commonEnv,
        DATABASE_URL: "postgresql://placeholder",
        PII_ENCRYPTION_KEY: "replace-me",
      },
      bundling: {
        minify: true,
        externalModules: ["@prisma/client", "playwright"],
      },
    });
    this.emailQueue.grantSendMessages(recurrenceFn);
    this.formQueue.grantSendMessages(recurrenceFn);

    new events.Rule(this, "DailyRecurrence", {
      schedule: events.Schedule.rate(cdk.Duration.days(1)),
      targets: [new eventsTargets.LambdaFunction(recurrenceFn)],
    });

    const inboundFn = new NodejsFunction(this, "InboundMailWorker", {
      entry: path.join(workersRoot, "src", "inbound-mail-handler.ts"),
      handler: "handler",
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.minutes(1),
      memorySize: 512,
      vpc: props.vpc,
      environment: {
        ...commonEnv,
        DATABASE_URL: "postgresql://placeholder",
        PII_ENCRYPTION_KEY: "replace-me",
      },
      bundling: {
        minify: true,
        externalModules: ["@prisma/client", "playwright"],
      },
    });
    props.inboundBucket.grantRead(inboundFn);
    props.inboundBucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(inboundFn),
      { prefix: "inbound/" },
    );

    // Playwright form worker: Fargate task definition (triggered by a small SQS poller Lambda)
    const cluster = new ecs.Cluster(this, "WorkerCluster", { vpc: props.vpc });
    const formTaskDef = new ecs.FargateTaskDefinition(this, "FormTask", {
      memoryLimitMiB: 2048,
      cpu: 1024,
    });
    props.evidenceBucket.grantReadWrite(formTaskDef.taskRole);
    props.databaseSecret.grantRead(formTaskDef.taskRole);

    formTaskDef.addContainer("form", {
      image: ecs.ContainerImage.fromAsset(path.join(__dirname, "..", ".."), {
        file: "packages/workers/Dockerfile",
      }),
      logging: ecs.LogDrivers.awsLogs({ streamPrefix: "bg-eraser-form" }),
      environment: {
        MOCK_WORKERS: "false",
        EVIDENCE_BUCKET: props.evidenceBucket.bucketName,
      },
    });

    const formDispatcher = new NodejsFunction(this, "FormDispatcher", {
      entry: path.join(workersRoot, "src", "form-dispatcher.ts"),
      handler: "handler",
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(30),
      environment: {
        CLUSTER_ARN: cluster.clusterArn,
        TASK_DEFINITION_ARN: formTaskDef.taskDefinitionArn,
        SUBNETS: props.vpc.privateSubnets.map((s) => s.subnetId).join(","),
        SECURITY_GROUPS: "",
      },
      bundling: { minify: true },
    });
    formDispatcher.addEventSource(
      new lambdaEventSources.SqsEventSource(this.formQueue, { batchSize: 1 }),
    );
    formDispatcher.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["ecs:RunTask"],
        resources: [formTaskDef.taskDefinitionArn],
      }),
    );
    formDispatcher.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["iam:PassRole"],
        resources: [formTaskDef.taskRole.roleArn, formTaskDef.executionRole!.roleArn],
      }),
    );

    new cdk.CfnOutput(this, "EmailQueueUrl", { value: this.emailQueue.queueUrl });
    new cdk.CfnOutput(this, "FormQueueUrl", { value: this.formQueue.queueUrl });
  }
}
