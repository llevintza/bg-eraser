import * as cdk from "aws-cdk-lib";
import * as ec2 from "aws-cdk-lib/aws-ec2";
import * as rds from "aws-cdk-lib/aws-rds";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as secretsmanager from "aws-cdk-lib/aws-secretsmanager";
import { Construct } from "constructs";

export interface DataStackProps extends cdk.StackProps {
  vpc: ec2.Vpc;
}

export class DataStack extends cdk.Stack {
  readonly dbSecret: secretsmanager.ISecret;
  readonly evidenceBucket: s3.Bucket;
  readonly databaseName = "bg_eraser";
  readonly cluster: rds.DatabaseCluster;

  constructor(scope: Construct, id: string, props: DataStackProps) {
    super(scope, id, props);

    this.dbSecret = new secretsmanager.Secret(this, "DbSecret", {
      generateSecretString: {
        secretStringTemplate: JSON.stringify({ username: "bg_eraser" }),
        generateStringKey: "password",
        excludePunctuation: true,
      },
    });

    this.cluster = new rds.DatabaseCluster(this, "Aurora", {
      engine: rds.DatabaseClusterEngine.auroraPostgres({
        version: rds.AuroraPostgresEngineVersion.VER_15_4,
      }),
      credentials: rds.Credentials.fromSecret(this.dbSecret),
      defaultDatabaseName: this.databaseName,
      writer: rds.ClusterInstance.serverlessV2("writer"),
      serverlessV2MinCapacity: 0.5,
      serverlessV2MaxCapacity: 2,
      vpc: props.vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_ISOLATED },
      storageEncrypted: true,
    });

    this.evidenceBucket = new s3.Bucket(this, "Evidence", {
      encryption: s3.BucketEncryption.KMS_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      lifecycleRules: [{ expiration: cdk.Duration.days(365) }],
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    new secretsmanager.Secret(this, "AppSecrets", {
      secretName: "bg-eraser/app",
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          AUTH_SECRET: "",
          PII_ENCRYPTION_KEY: "",
        }),
        generateStringKey: "AUTH_SECRET",
        excludePunctuation: true,
        passwordLength: 48,
      },
      description: "Rotate and set PII_ENCRYPTION_KEY manually after first deploy",
    });

    new cdk.CfnOutput(this, "EvidenceBucketName", { value: this.evidenceBucket.bucketName });
    new cdk.CfnOutput(this, "DbSecretArn", { value: this.dbSecret.secretArn });
  }
}
