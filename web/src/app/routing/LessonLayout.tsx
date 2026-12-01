import { Link } from '@tanstack/react-router';
import { Button } from '@ui-sdk/react/button';
import {
  createDrawerController,
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { useRef, useState, type ReactNode } from 'react';
import { PassiveListeningStatus } from '../../domains/chengyu';
import { AccountMenu } from '../../shared/ui/AccountMenu';
import './lesson-navigation.css';

type Props = {
  children: ReactNode;
  onStartSession?: () => void;
  startSessionDisabled?: boolean;
};

export function LessonLayout({ children, onStartSession, startSessionDisabled }: Props) {
  const [menu] = useState(createDrawerController);
  const startAfterClose = useRef(false);

  function startSession() {
    startAfterClose.current = true;
    if (!menu.close()) startAfterClose.current = false;
  }

  function finishMenuTransition(open: boolean) {
    if (open || !startAfterClose.current) return;
    startAfterClose.current = false;
    if (!startSessionDisabled) onStartSession?.();
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <span className="brand">
            <span className="brand-mark" lang="zh-Hans" aria-hidden="true">中</span>
            <span className="brand-wordmark">Chinesisch</span>
          </span>
          <div className="site-header-actions">
            <PassiveListeningStatus />
            <AccountMenu />
            <Drawer side="left" controller={menu} onOpenChangeComplete={finishMenuTransition}>
              <DrawerTrigger className="lesson-menu-button" aria-label="Menü öffnen">
                <span className="lesson-menu-icon" aria-hidden="true" />
              </DrawerTrigger>
              <DrawerBackdrop className="lesson-drawer-backdrop" />
              <DrawerContent className="lesson-drawer">
                <div className="lesson-drawer-header">
                  <DrawerTitle className="lesson-drawer-title">Lektionen</DrawerTitle>
                  <DrawerClose className="lesson-menu-button" aria-label="Menü schließen">
                    <span className="lesson-close-icon" aria-hidden="true" />
                  </DrawerClose>
                </div>
                <nav className="lesson-nav" aria-label="Lektionen">
                  <Link
                    to="/"
                    className="lesson-link"
                    activeOptions={{ exact: true }}
                    onClick={() => menu.close()}
                  >
                    Radikale
                  </Link>
                  <Link
                    to="/zahlen"
                    className="lesson-link"
                    activeOptions={{ exact: true }}
                    onClick={() => menu.close()}
                  >
                    Zahlen
                  </Link>
                  <Link
                    to="/chengyu"
                    className="lesson-link"
                    activeOptions={{ exact: true }}
                    onClick={() => menu.close()}
                  >
                    Chengyu
                  </Link>
                </nav>
                {onStartSession && (
                  <div className="lesson-drawer-actions">
                    <Button
                      className="button button-outline"
                      disabled={startSessionDisabled}
                      onClick={startSession}
                    >
                      Lernsession starten
                    </Button>
                  </div>
                )}
              </DrawerContent>
            </Drawer>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
