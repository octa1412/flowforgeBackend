import { db } from "../db/mysql";

export async function seedWorkflows() {
  console.log("Seeding workflows...");

  const workflows = [
    {
      name: "HTTP + Delay Flow",
      definition: {
        steps: [
          {
            id: "step1",
            name: "Fetch Post",
            type: "http",
            retry: 2,
            config: {
              url: "https://jsonplaceholder.typicode.com/posts/1",
              method: "GET",
            },
          },
          {
            id: "step2",
            name: "Wait",
            type: "delay",
            dependsOn: "step1",
            config: {
              duration: 2000,
            },
          },
        ],
      },
    },

    {
      name: "Retry Test Flow",
      definition: {
        steps: [
          {
            id: "step1",
            name: "Bad Request",
            type: "http",
            retry: 3,
            config: {
              url: "https://salah-domain-ini.com",
              method: "GET",
            },
          },
        ],
      },
    },

    {
      name: "Multi API Flow",
      definition: {
        steps: [
          {
            id: "step1",
            name: "Users API",
            type: "http",
            config: {
              url: "https://jsonplaceholder.typicode.com/users",
              method: "GET",
            },
          },
          {
            id: "step2",
            name: "Posts API",
            type: "http",
            dependsOn: "step1",
            config: {
              url: "https://jsonplaceholder.typicode.com/posts",
              method: "GET",
            },
          },
        ],
      },
    },
  ];

  for (const w of workflows) {
    await db.query(
      `INSERT INTO workflows (name, definition, created_at)
       VALUES (?, ?, NOW())`,
      [w.name, JSON.stringify(w.definition)]
    );
  }

  console.log("Workflows seeded");
}