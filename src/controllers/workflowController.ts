import { Request, Response } from "express";
import { db } from "../db/mysql";
import { runWorkflow } from "../engine/runner";

export async function createWorkflow(
  req: Request,
  res: Response
) {
  try {
    const { name, steps } = req.body;
    const workflowDefinition = {
      name,
      steps,
    };

    await (db as any).query(
      `
      INSERT INTO workflows
      (name, definition)
      VALUES (?, ?)
      `,
      [name, JSON.stringify(workflowDefinition)]
    );

    res.json({success: true, message: "Workflow created"});

  } catch (error) {
    console.error(error);
    
    res.status(500).json({
      success: false,
      message: "Failed to create workflow",
    });
  }
}

export async function runWorkflowById(
  req: Request,
  res: Response
) {
  try {
    const workflowId = req.params.id;
    const [rows]: any = await (db as any).query(
      `
      SELECT * FROM workflows
      WHERE id = ?
      `,
      [workflowId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    const workflow = rows[0];
    const definition = workflow.definition;
    const [runResult]: any = await (db as any).query(
      `
      INSERT INTO workflow_runs
      (
        workflow_id,
        status,
        started_at
      )
      VALUES (?, ?, NOW())
      `,
      [workflowId,"running"]
    );

    const workflowRunId = runResult.insertId;

    try {
      await runWorkflow(
        definition,
        workflowRunId
      );

      await (db as any).query(
        `
        UPDATE workflow_runs
        SET
          status = ?,
          finished_at = NOW()
        WHERE id = ?
        `,
        ["success", workflowRunId]
      );

    } catch (error) {
      await (db as any).query(
        `
        UPDATE workflow_runs
        SET
          status = ?,
          finished_at = NOW()
        WHERE id = ?
        `,
        ["failed", workflowRunId]
      );
    }

    res.json({
      success: true,
      workflowRunId,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to run workflow",
    });
  }
}

export async function getWorkflows(
  req: Request,
  res: Response
) {
  try {
    const [rows] = await (db as any).query(
      `
      SELECT *
      FROM workflows
      ORDER BY id DESC
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch workflows",
    });
  }
}

export async function getWorkflowRuns(
  req: Request,
  res: Response
) {
  try {
    const [rows] = await (db as any).query(
      `
      SELECT *
      FROM workflow_runs
      ORDER BY id DESC
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch workflow runs",
    });
  }
}

export async function getWorkflowRunDetail(
  req: Request,
  res: Response
) {
  try {
    const runId = req.params.id;
    const [runs]: any = await (db as any).query(
      `
      SELECT *
      FROM workflow_runs
      WHERE id = ?
      `,
      [runId]
    );

    if (runs.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Run not found",
      });
    }

    const [steps] = await (db as any).query(
      `
      SELECT *
      FROM step_runs
      WHERE workflow_run_id = ?
      ORDER BY id ASC
      `,
      [runId]
    );

    res.json({
      success: true,
      data: {
        workflowRun: runs[0],
        steps,
      },
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch run detail",
    });
  }
}

export async function getWorkflowById(
  req: Request,
  res: Response
) {
  try {
    const id = req.params.id
    const [rows]: any =
      await (db as any).query(
        `
        SELECT *
        FROM workflows
        WHERE id = ?
        `,
        [id]
      )

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found',
      })
    }

    res.json({
      success: true,
      data: rows[0],
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch workflow',
    })
  }
}


export async function updateWorkflow(
  req: Request,
  res: Response
) {
  try {
    const id = req.params.id
    const {
      name,
      steps,
    } = req.body

    await (db as any).query(
      `
      UPDATE workflows
      SET
        name = ?,
        definition = ?
      WHERE id = ?
      `,
      [ name,
        JSON.stringify({
          name,
          steps,
        }),
        id,
      ]
    )

    res.json({
      success: true,
      message:
        'Workflow updated',
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message:
        'Failed to update workflow',
    })
  }
}