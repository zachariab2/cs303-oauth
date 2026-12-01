import { Suspense } from "react";

import AuthPanel, { AuthPanelFallback } from "@/app/components/AuthPanel";

import styles from "./page.module.css";

/**
 * Not async, and never awaits `searchParams` — it passes the promise down.
 * Awaiting here would pull request-time data into the shell and stop the page
 * prerendering.
 */
export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>CS303 OAuth</h1>
        <p className={styles.subtitle}>
          Sign in with GitHub to see your profile.
        </p>
      </header>

      <Suspense fallback={<AuthPanelFallback />}>
        <AuthPanel searchParams={searchParams} />
      </Suspense>

      <footer className={styles.footer}>
        Zacharia Bouzarouata &middot; Authorization Code flow, no auth library
      </footer>
    </main>
  );
}
