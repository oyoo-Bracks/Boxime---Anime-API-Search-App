
export async function readApiResponse<T>(
  response: Response,
): Promise<T> {
  const responseText = await response.text();

  try {
    return JSON.parse(responseText) as T;
  } catch {
    const contentType = response.headers.get("content-type") ?? "unknown";

    throw new Error(
      `Expected JSON from the API, but received ${contentType} (HTTP ${response.status}). `,
    
    );
  }
}
