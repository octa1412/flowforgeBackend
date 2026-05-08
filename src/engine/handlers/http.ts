import axios from "axios";

export async function executeHttp(
  step: any
) {
  const response = await axios({
    method: step.config.method,
    url: step.config.url,
  });

  return response.data;
}