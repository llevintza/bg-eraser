import * as cdk from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as ses from "aws-cdk-lib/aws-ses";
import * as sesActions from "aws-cdk-lib/aws-ses-actions";
import { Construct } from "constructs";

export interface MailStackProps extends cdk.StackProps {
  domainName?: string;
}

export class MailStack extends cdk.Stack {
  readonly inboundBucket: s3.Bucket;
  readonly fromEmail: string;

  constructor(scope: Construct, id: string, props: MailStackProps) {
    super(scope, id, props);

    this.inboundBucket = new s3.Bucket(this, "InboundMail", {
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      lifecycleRules: [{ expiration: cdk.Duration.days(180) }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const domain = props.domainName;
    this.fromEmail = domain ? `removals@${domain}` : "removals@example.com";

    if (domain) {
      const identity = new ses.EmailIdentity(this, "DomainIdentity", {
        identity: ses.Identity.domain(domain),
      });

      const ruleSet = new ses.ReceiptRuleSet(this, "InboundRules", {
        receiptRuleSetName: "bg-eraser-inbound",
      });

      ruleSet.addRule("StoreInbound", {
        recipients: [`removals@${domain}`, `replies@${domain}`],
        actions: [
          new sesActions.S3({
            bucket: this.inboundBucket,
            objectKeyPrefix: "inbound/",
          }),
        ],
        enabled: true,
      });

      new cdk.CfnOutput(this, "SesIdentityArn", { value: identity.emailIdentityArn });
    } else {
      new cdk.CfnOutput(this, "SesNote", {
        value: "Pass -c domainName=your.domain to configure SES identity + inbound rules",
      });
    }

    new cdk.CfnOutput(this, "FromEmail", { value: this.fromEmail });
    new cdk.CfnOutput(this, "InboundBucketName", { value: this.inboundBucket.bucketName });
  }
}
