import styles from './ReadingProgress.module.css'

export default function ReadingProgress({value}) {
  const progress = Math.min(100, Math.max(0, value))
  return <div className={styles.track} role="progressbar" aria-label="阅读进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-valuetext={`已阅读 ${progress}%`} aria-orientation="vertical">
    <div className={styles.fill} style={{transform: `scaleY(${progress / 100})`}} />
  </div>
}
