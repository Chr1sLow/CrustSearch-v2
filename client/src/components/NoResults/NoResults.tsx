import styles from './NoResults.module.scss';

export function NoResults() {
  return (
    <div className={styles.noResults}>
      <h2 className={styles.title}>Your search did not match any documents</h2>
      <p className={styles.intro}>Try these things to help your search:</p>
      <ul className={styles.tips}>
        <li>Check your spelling</li>
        <li>Make sure what you are searching for exists</li>
        <li>Search for something else related</li>
      </ul>
    </div>
  );
}
