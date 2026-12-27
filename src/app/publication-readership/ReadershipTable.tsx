import Link from "next/link";
import { visitsText, type Reader } from "@/lib/readership";
import styles from "./readership.module.css";

export function ReadershipTable({
  caption,
  rows,
  here,
  showTopic,
}: {
  caption: string;
  rows: { rank: number; row: Reader }[];
  here?: string;
  showTopic?: boolean;
}) {
  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.num}>Rank</th>
            <th scope="col">Publication</th>
            {showTopic ? <th scope="col">Covers</th> : null}
            <th scope="col" className={styles.num}>Monthly visits</th>
            <th scope="col" className={styles.num}>Domain rating</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ rank, row }) => {
            const self = row.outlet.slug === here;
            return (
              <tr key={row.outlet.slug} className={self ? styles.here : undefined}>
                <td className={styles.num}>{rank}</td>
                <th scope="row">
                  {self ? row.outlet.name : (
                    <Link href={`/publication-readership/${row.outlet.slug}`}>{row.outlet.name}</Link>
                  )}
                </th>
                {showTopic ? <td>{row.topic}</td> : null}
                <td className={styles.num}>{visitsText(row.visits)}</td>
                <td className={styles.num}>{row.dr ?? "Not listed"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
