import { useTranslation } from 'react-i18next'
import styles from './PagePlaceholder.module.css'

interface PagePlaceholderProps {
  /** i18n key of the page title, e.g. "pages.analytics". */
  titleKey: string
}

/** Temporary page body used until a feature fills the page. */
export function PagePlaceholder({ titleKey }: PagePlaceholderProps) {
  const { t } = useTranslation()
  return (
    <section className={styles.root}>
      <h1 className={styles.title}>{t(titleKey)}</h1>
      <p className={styles.text}>{t('placeholder')}</p>
    </section>
  )
}
