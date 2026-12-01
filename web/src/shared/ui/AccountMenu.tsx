import { Button } from '@ui-sdk/react/button';
import { Menu, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuTrigger } from '@ui-sdk/react/menu';
import { useId, useState } from 'react';
import { useAuth } from '../../infrastructure/auth/AuthProvider';
import './account-menu.css';

export function AccountMenu() {
  const { runtime, snapshot } = useAuth();
  const [failure, setFailure] = useState<string>();
  const errorId = useId();

  async function run(action: () => unknown, message: string) {
    setFailure(undefined);
    try {
      await action();
    } catch {
      setFailure(message);
    }
  }

  if (snapshot.status === 'disabled') return null;

  if (snapshot.status === 'checking') {
    return (
      <div className="account-menu account-menu-checking" role="status" aria-label="Anmeldung wird geprüft">
        <span className="account-menu-spinner" aria-hidden="true" />
        <span className="account-menu-visually-hidden">Anmeldung wird geprüft</span>
      </div>
    );
  }

  const unavailable = snapshot.status === 'unavailable';
  const error = unavailable ? 'Anmeldung nicht verfügbar.' : failure;
  const username = snapshot.username?.trim();

  return (
    <div className="account-menu">
      {snapshot.status === 'authenticated' ? (
        <Menu onAction={() => run(() => runtime.logout(), 'Abmeldung fehlgeschlagen.')} pendingAnnouncement="Abmeldung läuft">
          <MenuTrigger
            className="account-menu-trigger account-menu-trigger-signed-in"
            aria-label={username ? `Konto von ${username}` : 'Konto'}
            aria-describedby={error ? errorId : undefined}
            title={username}
          >
            <bdi className="account-menu-name">{username || 'Konto'}</bdi>
            <span className="account-menu-chevron" aria-hidden="true" />
          </MenuTrigger>
          <MenuContent className="account-menu-popup" align="end" sideOffset={7} collisionPadding={12}>
            <MenuGroup>
              {username && <MenuGroupLabel className="account-menu-full-name"><bdi>{username}</bdi></MenuGroupLabel>}
              <MenuItem className="account-menu-item" value="logout">Abmelden</MenuItem>
            </MenuGroup>
          </MenuContent>
        </Menu>
      ) : unavailable ? (
        <Button
          className="account-menu-trigger"
          aria-label="Anmeldung erneut versuchen"
          aria-describedby={errorId}
          onClick={() => run(() => runtime.initialize(), 'Anmeldung nicht verfügbar.')}
          pendingAnnouncement="Anmeldung wird geprüft"
        >
          Erneut versuchen
        </Button>
      ) : (
        <Button
          className="account-menu-trigger"
          aria-describedby={error ? errorId : undefined}
          onClick={() => run(() => runtime.login(), 'Anmeldung fehlgeschlagen.')}
          pendingAnnouncement="Anmeldung wird geöffnet"
        >
          Einloggen
        </Button>
      )}
      {error && <p className="account-menu-error" id={errorId} role="alert">{error}</p>}
    </div>
  );
}
