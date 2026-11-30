import { createStore } from '@xstate/store-react';
import { DbConnection, type ErrorContext } from '../../module_bindings/index';

const host = import.meta.env.VITE_SPACETIME_URL || 'ws://127.0.0.1:3001';
const database = import.meta.env.VITE_SPACETIME_DB || 'chinese-radicals';
const localTokenKey = `spacetime:${host}:${database}:token`;

export type ConnectionProblem = { message: string; stopped: boolean; canResetLocalIdentity: boolean };
export type ConnectionRecovery = ReturnType<typeof createSpacetimeRuntime>['connectionRecovery'];

function isRejectedToken(error: Error) {
  return error.name === 'WebSocketTokenError' && 'status' in error && (error.status === 401 || error.status === 403);
}

export function createSpacetimeRuntime() {
  const recoveryStore = createStore({
    context: { problem: undefined as ConnectionProblem | undefined },
    on: {
      failed: (_context, event: { problem: ConnectionProblem }) => ({ problem: event.problem }),
      connected: () => ({ problem: undefined }),
    },
  });
  function resetLocalIdentity() {
    window.localStorage.removeItem(localTokenKey);
    window.location.reload();
  }

  function reportFailure(connection: ErrorContext, error: Error, stopped: boolean) {
    recoveryStore.trigger.failed({
      problem: {
        message: error.message,
        stopped,
        canResetLocalIdentity: Boolean(window.localStorage.getItem(localTokenKey)),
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
    .withToken(window.localStorage.getItem(localTokenKey) ?? undefined)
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
      activeConnection = connection;
      window.localStorage.setItem(localTokenKey, token);
    });

  return { connectionBuilder, connectionRecovery: { store: recoveryStore, resetLocalIdentity } };
}
