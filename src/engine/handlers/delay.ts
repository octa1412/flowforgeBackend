export async function executeDelay(step: any) {
  return new Promise(resolve =>
    setTimeout(resolve, step.config.duration)
  );
}