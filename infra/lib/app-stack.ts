import * as path from "node:path";
import * as cdk from "aws-cdk-lib";
import * as ec2 from "aws-cdk-lib/aws-ec2";
import * as ecs from "aws-cdk-lib/aws-ecs";
import * as ecsPatterns from "aws-cdk-lib/aws-ecs-patterns";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as secretsmanager from "aws-cdk-lib/aws-secretsmanager";
import * as sqs from "aws-cdk-lib/aws-sqs";
import { Construct } from "constructs";

export interface AppStackProps extends cdk.StackProps {
  vpc: ec2.Vpc;
  databaseSecret: secretsmanager.ISecret;
  evidenceBucket: s3.IBucket;
  emailQueue: sqs.IQueue;
  formQueue: sqs.IQueue;
  fromEmail: string;
  databaseName: string;
}

export class AppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: AppStackProps) {
    super(scope, id, props);

    const cluster = new ecs.Cluster(this, "AppCluster", { vpc: props.vpc });

    const service = new ecsPatterns.ApplicationLoadBalancedFargateService(this, "Web", {
      cluster,
      cpu: 512,
      memoryLimitMiB: 1024,
      desiredCount: 1,
      publicLoadBalancer: true,
      taskImageOptions: {
        image: ecs.ContainerImage.fromAsset(path.join(__dirname, "..", ".."), {
          file: "apps/web/Dockerfile",
        }),
        containerPort: 3000,
        environment: {
          NODE_ENV: "production",
          MOCK_WORKERS: "false",
          SES_FROM_EMAIL: props.fromEmail,
          EMAIL_REMOVALS_QUEUE_URL: props.emailQueue.queueUrl,
          FORM_REMOVALS_QUEUE_URL: props.formQueue.queueUrl,
          EVIDENCE_BUCKET: props.evidenceBucket.bucketName,
          AUTH_URL: "https://replace-with-alb-or-domain",
          AUTH_ALLOWED_EMAILS: "you@example.com",
          // Secrets should be wired from Secrets Manager in production; placeholders for first deploy
          DATABASE_URL: "postgresql://placeholder",
          AUTH_SECRET: "replace-me",
          PII_ENCRYPTION_KEY: "replace-me",
        },
      },
    });

    props.emailQueue.grantSendMessages(service.taskDefinition.taskRole);
    props.formQueue.grantSendMessages(service.taskDefinition.taskRole);
    props.evidenceBucket.grantRead(service.taskDefinition.taskRole);
    props.databaseSecret.grantRead(service.taskDefinition.taskRole);

    new cdk.CfnOutput(this, "LoadBalancerDns", {
      value: service.loadBalancer.loadBalancerDnsName,
    });
  }
}
