import { QueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { setOnRemoteDataChanged } from "./cloud-sync";
import { localDb } from "./drizzle-orm";

export { z };

export type Ctx = {
  db: <T = any>() => typeof localDb;
  invalidateQueries: () => void;
};

export type ActionsModule = Record<string, any>;

export function defineAction<T extends { input?: any; output?: any; handler: (ctx: Ctx, args: any) => Promise<any> }>(
  def: T,
): T {
  return def;
}

export const spaceQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

setOnRemoteDataChanged(() => {
  void spaceQueryClient.invalidateQueries();
});

export function SafeAreaTopScrim() {
  return null;
}

export function setFailureNoticeText(_fn: (error: unknown, message: string) => string) {
  // No-op in standalone web build
}

export function actionFields<T = any>(): any {
  return {
    updateExamDate: {
      examDate: {
        type: "date",
      },
    },
  };
}

export function createActionClient<TActions extends Record<string, any>>(actionsImpl?: TActions) {
  const ctx: Ctx = {
    db: () => localDb,
    invalidateQueries: () => {
      void spaceQueryClient.invalidateQueries();
    },
  };
  return new Proxy({} as any, {
    get(_target, prop: string) {
      return async (args?: any) => {
        const def = actionsImpl?.[prop];
        if (!def || typeof def.handler !== "function") {
          throw new Error(`Unknown action: ${prop}`);
        }
        const parsed = def.input ? def.input.parse(args ?? {}) : args;
        return await def.handler(ctx, parsed);
      };
    },
  });
}

export type ApiRequest<TClient, K extends keyof TClient> = TClient[K] extends (args: infer A) => any ? A : never;
export type ApiResponse<TClient, K extends keyof TClient> = TClient[K] extends (...args: any[]) => Promise<infer R> ? R : never;
