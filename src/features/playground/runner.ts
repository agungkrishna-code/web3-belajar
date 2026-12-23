export type Check = { title: string; passed: boolean; detail?: string };
export type RunResult = { checks: Check[]; output?: string; error?: string };
export type RunRequest = { source: string; compilerUrl: string; practice: boolean };

export function listen(run: (input: RunRequest) => Promise<RunResult>) {
  self.onmessage = async ({ data }: MessageEvent<RunRequest>) => {
    try {
      self.postMessage(await run(data));
    } catch (error) {
      const message = error && typeof error === 'object' && 'message' in error ? error.message : error;
      self.postMessage({ checks: [], error: String(message).slice(0, 1600) });
    }
  };
}
