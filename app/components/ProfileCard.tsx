import Image from "next/image";

import type { GitHubUser } from "@/lib/types";

import styles from "./ProfileCard.module.css";

/** Formats "2021-09-14T18:02:41Z" as "September 2021". */
function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statValue}>{value.toLocaleString()}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

/** Rendered only when GitHub actually returned a value for the field. */
function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;

  return (
    <div className={styles.detail}>
      <dt className={styles.detailLabel}>{label}</dt>
      <dd className={styles.detailValue}>{value}</dd>
    </div>
  );
}

export default function ProfileCard({ user }: { user: GitHubUser }) {
  return (
    <section className={styles.card}>
      <div className={styles.identity}>
        <Image
          className={styles.avatar}
          src={user.avatar_url}
          alt=""
          width={88}
          height={88}
          priority
        />

        <div className={styles.names}>
          <h2 className={styles.name}>{user.name ?? user.login}</h2>
          <a
            className={styles.login}
            href={user.html_url}
            target="_blank"
            rel="noreferrer"
          >
            @{user.login}
          </a>
        </div>
      </div>

      {user.bio && <p className={styles.bio}>{user.bio}</p>}

      <div className={styles.stats}>
        <Stat label="Repositories" value={user.public_repos} />
        <Stat label="Followers" value={user.followers} />
        <Stat label="Following" value={user.following} />
      </div>

      <dl className={styles.details}>
        <Detail label="Location" value={user.location} />
        <Detail label="Company" value={user.company} />
        {/* Often absent: guaranteeing it would need the wider user:email scope. */}
        <Detail label="Email" value={user.email} />
        <Detail label="Joined" value={formatJoined(user.created_at)} />
      </dl>

      {/* POST, so that a prefetch or an image request cannot sign the user out. */}
      <form action="/api/auth/logout" method="post">
        <button className={styles.signOut} type="submit">
          Sign out
        </button>
      </form>
    </section>
  );
}
