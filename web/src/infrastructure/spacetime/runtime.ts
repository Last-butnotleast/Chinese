import { QueryClient } from '@tanstack/react-query';
import { createStore } from '@xstate/store-react';
import { SpacetimeDBQueryClient } from 'spacetimedb/tanstack';
import { DbConnection, type ErrorContext } from '../../module_bindings/index';
import type { AuthSession } from '../auth/session';

const host = import.meta.env.VITE_SPACETIME_URL || 'ws://127.0.0.1:3001';
const database = import.meta.env.VITE_SPACETIME_DB || 'chinese';
const localTokenKey = `spacetime:${host}:${database}:token`;
const liveQueryKey = ['spacetimedb'];

export type ConnectionProblem = { message: string; stopped: boolean; canResetLocalIdentity: boolean };
export type ConnectionRecovery = ReturnType<typeof createSpacetimeRuntime>['connectionRecovery'];

function isRejectedToken(error: Error) {
  return error.name === 'WebSocketTokenError' && 'status' in error && (error.status === 401 || error.status === 403);
}

export function createSpacetimeRuntime(session: AuthSession) {
  const bridge = new SpacetimeDBQueryClient();
  const queryClient = new QueryClient();
  queryClient.setQueryDefaults(liveQueryKey, {
    queryFn: bridge.queryFn,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
  bridge.connect(queryClient);

  const initialToken =
    session.mode === 'dev'
      ? (window.localStorage.getItem(localTokenKey) ?? undefined)
      : session.token;

  const recoveryStore = createStore({
    context: { problem: undefined as ConnectionProblem | undefined },
    on: {
      failed: (_context, event: { problem: ConnectionProblem }) => ({ problem: event.problem }),
      connected: () => ({ problem: undefined }),
    },
  });
  const resetLocalIdentity = session.mode === 'dev' ? () => {
    window.localStorage.removeItem(localTokenKey);
    window.location.reload();
  } : undefined;

  function reportFailure(connection: ErrorContext, error: Error, stopped: boolean) {
    recoveryStore.trigger.failed({
      problem: {
        message: error.message,
        stopped,
        canResetLocalIdentity: session.mode === 'dev' && Boolean(window.localStorage.getItem(localTokenKey)),
      },
    });
    if (stopped) {
      // The React provider otherwise replaces a connection when SDK retries end.
      connection.disconnect();
    }
  }

  let activeConnection: DbConnection | undefined;
  const connectionBuilder = DbConnection.builder()
    .withUri(host)
    .withDatabaseName(database)
    .withToken(initialToken)
    .onConnectError((connection, error, nextAttempt) => {
      const stopped = nextAttempt === undefined && (
        isRejectedToken(error) || error.name === 'IdentityChangedError' || connection === activeConnection
      );
      reportFailure(connection, error, stopped);
    })
    .onDisconnect((connection, error, nextAttempt) => {
      if (error) reportFailure(connection, error, nextAttempt === undefined);
    })
    .onAutomaticReconnect(() => recoveryStore.trigger.connected())
    .onConnect((connection, _identity, token) => {
      recoveryStore.trigger.connected();
      if (session.mode === 'dev') {
        window.localStorage.setItem(localTokenKey, token);
      }

      const replacingConnection = activeConnection && activeConnection !== connection;
      if (replacingConnection) {
        // Ordinary reconnects retain the SDK's table handles. A new connection
        // object needs a new set of subscriptions for all active queries.
        bridge.disconnect();
        bridge.connect(queryClient);
      }

      activeConnection = connection;
      bridge.setConnection(connection);
      if (replacingConnection) {
        void queryClient.resetQueries({ queryKey: liveQueryKey });
      }
    });

  if (session.refreshToken) {
    connectionBuilder.withTokenProvider(session.refreshToken);
  }

  return { connectionBuilder, queryClient, connectionRecovery: { store: recoveryStore, resetLocalIdentity } };
}
