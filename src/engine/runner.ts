import { executeHttp } from "./handlers/http";
import { executeDelay } from "./handlers/delay";
import { db } from "../db/mysql";
import { io } from "../app";
import { sleep } from "../utils/sleep";

const handlers: Record<string, any> = {
  http: executeHttp,
  delay: executeDelay,
};

export async function runWorkflow(
  workflow: any,
  workflowRunId: number
) {
  console.log("Starting workflow:", workflow.name);

  for (const step of workflow.steps) {
    console.log(`Running step: ${step.id}`);

    io.emit("workflow-update", {
      workflowRunId,
      stepId: step.id,
      status: "running",
    });

    const handler = handlers[step.type];

    if (!handler) {
      throw new Error(`Unknown step type: ${step.type}`);
    }

    try {
      await (db as any).query(
        `
        INSERT INTO step_runs
        (
          workflow_run_id,
          step_id,
          status,
          started_at
        )
        VALUES (?, ?, ?, NOW())
        `,
        [
          workflowRunId, 
          step.id, 
          "running",
        ]
      );

      // execute step
      const maxRetries = step.retry || 0;
      let attempt = 0;
      let result;

      while (attempt <= maxRetries) {
        try {
          result = await handler(step);
          break;
        } catch (error) {
          attempt++;
          if (attempt > maxRetries) {
            throw error;
          }

          const backoff =
            Math.pow(2, attempt) * 1000;

          console.log(
            `Retrying ${step.id} in ${backoff}ms`
          );

          io.emit("workflow-update", {
            workflowRunId,
            stepId: step.id,
            status: "retry",
            message: `Retrying attempt ${attempt} in ${backoff}ms`
          })

          await sleep(backoff);
        }
      }

      // update success
      await (db as any).query(
        `
        UPDATE step_runs
        SET
          status = ?,
          output = ?,
          finished_at = NOW()
        WHERE workflow_run_id = ?
        AND step_id = ?
        `,
        [
          "success",
          JSON.stringify(result),
          workflowRunId,
          step.id,
        ]
      );

      console.log(`Step ${step.id} success`);

      io.emit("workflow-update", {
        workflowRunId,
        stepId: step.id,
        status: "success",
        output: result,
      });

    } catch (error: any) {
      // update failed
      await (db as any).query(
        `
        UPDATE step_runs
        SET
          status = ?,
          error = ?,
          finished_at = NOW()
        WHERE workflow_run_id = ?
        AND step_id = ?
        `,
        [
          "failed",
          error.message,
          workflowRunId,
          step.id,
        ]
      );

      console.error(`Step ${step.id} failed`);

      io.emit("workflow-update", {
        workflowRunId,
        stepId: step.id,
        status: "failed",
        error: error.message,
      });

      throw error;
    }
  }

  console.log("Workflow completed");
}