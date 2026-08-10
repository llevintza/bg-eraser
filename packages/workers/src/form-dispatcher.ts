import type { SQSEvent, SQSHandler } from "aws-lambda";
import { ECSClient, RunTaskCommand } from "@aws-sdk/client-ecs";

const ecs = new ECSClient({});

export const handler: SQSHandler = async (event: SQSEvent) => {
  const cluster = process.env.CLUSTER_ARN;
  const taskDefinition = process.env.TASK_DEFINITION_ARN;
  const subnets = (process.env.SUBNETS ?? "").split(",").filter(Boolean);
  const securityGroups = (process.env.SECURITY_GROUPS ?? "").split(",").filter(Boolean);

  if (!cluster || !taskDefinition || subnets.length === 0) {
    throw new Error("ECS dispatch env vars are not configured");
  }

  for (const record of event.Records) {
    await ecs.send(
      new RunTaskCommand({
        cluster,
        taskDefinition,
        launchType: "FARGATE",
        networkConfiguration: {
          awsvpcConfiguration: {
            subnets,
            securityGroups: securityGroups.length ? securityGroups : undefined,
            assignPublicIp: "DISABLED",
          },
        },
        overrides: {
          containerOverrides: [
            {
              name: "form",
              environment: [{ name: "FORM_JOB_JSON", value: record.body }],
            },
          ],
        },
      }),
    );
  }
};

export default handler;
