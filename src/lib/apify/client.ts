const APIFY_BASE_URL = 'https://api.apify.com/v2';

export async function runApifyActor(
  actorId: string,
  input: Record<string, unknown>
): Promise<Record<string, unknown>[]> {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) throw new Error('APIFY_API_TOKEN is not set');

  // Start the actor run
  const runResponse = await fetch(
    `${APIFY_BASE_URL}/acts/${actorId}/runs?token=${token}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }
  );

  if (!runResponse.ok) {
    const errText = await runResponse.text();
    throw new Error(`Apify run failed: ${errText}`);
  }

  const runData = await runResponse.json();
  const runId = runData.data.id;

  // Wait for the run to complete
  let status = runData.data.status;
  let attempts = 0;
  const maxAttempts = 60; // 5 minutes max

  while (status !== 'SUCCEEDED' && status !== 'FAILED' && attempts < maxAttempts) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    const statusResponse = await fetch(
      `${APIFY_BASE_URL}/actor-runs/${runId}?token=${token}`
    );
    const statusData = await statusResponse.json();
    status = statusData.data.status;
    attempts++;
  }

  if (status !== 'SUCCEEDED') {
    throw new Error(`Apify run failed with status: ${status}`);
  }

  // Get the dataset items
  const datasetId = runData.data.defaultDatasetId;
  const dataResponse = await fetch(
    `${APIFY_BASE_URL}/datasets/${datasetId}/items?token=${token}`
  );

  if (!dataResponse.ok) {
    throw new Error('Failed to fetch Apify dataset');
  }

  return dataResponse.json();
}
