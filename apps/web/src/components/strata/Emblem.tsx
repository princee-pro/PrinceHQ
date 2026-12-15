import type { Climate } from '@/content/climate'

import styles from './emblem.module.css'

// The emblems of the flagship climates (P2-04 section 3), drawn as in the
// reference pages. Decorative: the vitrine or gallery always names the work
// in text beside them, so every emblem is aria-hidden.

const STRATA = [
  { d: 'M10 30 C60 18 90 44 130 30 S210 18 250 32', letter: 'A', y: 27 },
  { d: 'M10 58 C50 70 100 44 140 60 S220 72 250 56', letter: 'B', y: 55 },
  { d: 'M10 88 C70 80 100 100 150 86 S220 96 250 90', letter: 'C', y: 85 },
  { d: 'M10 116 C60 128 110 104 160 118 S230 126 250 114', letter: 'D', y: 113 },
  { d: 'M10 144 C50 136 120 156 170 142 S230 140 250 148', letter: 'E', y: 141 },
  { d: 'M10 172 C80 182 120 162 180 174 S240 178 250 170', letter: 'F', y: 169 },
  { d: 'M10 200 C70 194 140 208 190 198 S240 196 250 202', letter: 'G', y: 197 },
]

function Axiis() {
  return (
    <svg className={styles.emblem} viewBox="0 0 240 240" fill="none" aria-hidden="true" focusable="false">
      <circle className={styles.axiisOuter} cx="120" cy="120" r="108" />
      <circle className={styles.axiisDashed} cx="120" cy="120" r="84" />
      <circle className={styles.axiisTeal} cx="120" cy="120" r="60" />
      <circle className={styles.axiisInner} cx="120" cy="120" r="36" />
      <circle className={styles.axiisCore} cx="120" cy="120" r="7" />
      <rect className={styles.axiisGap} x="112" y="4" width="16" height="30" />
      <rect className={styles.axiisGate} x="113" y="10" width="14" height="18" />
      <path className={styles.axiisPath} d="M120 34v26" />
    </svg>
  )
}

function Fxil() {
  return (
    <svg className={`${styles.emblem} ${styles.wide}`} viewBox="0 0 260 220" fill="none" aria-hidden="true" focusable="false">
      {STRATA.map((stratum, index) => (
        <path key={stratum.letter} className={styles.fxilStratum} data-depth={index} d={stratum.d} />
      ))}
      <g className={styles.letters}>
        {STRATA.map((stratum) => (
          <text key={stratum.letter} x="0" y={stratum.y}>
            {stratum.letter}
          </text>
        ))}
      </g>
    </svg>
  )
}

function Princehq() {
  return (
    <svg className={`${styles.emblem} ${styles.plan}`} viewBox="0 0 240 220" fill="none" aria-hidden="true" focusable="false">
      <rect className={styles.planWall} x="10" y="10" width="220" height="200" />
      <path className={styles.planWall} d="M10 80H120M120 10V150M120 150H230M70 80V210M170 150V210" />
      <path className={styles.planDoor} d="M120 60a20 20 0 0 1 20 20" />
      <path className={styles.planDoor} d="M70 120a20 20 0 0 0 20 -20" />
      <path className={styles.planDoor} d="M170 170a18 18 0 0 1 18 -18" />
      <g className={styles.planLetters}>
        <text x="18" y="24">A</text>
        <text x="128" y="24">B</text>
        <text x="18" y="94">C</text>
        <text x="78" y="164">D</text>
        <text x="128" y="164">E</text>
        <text x="178" y="164">F</text>
      </g>
    </svg>
  )
}

/** The museum's own mark, for any other exhibit: a specimen under a crosshair, in its case. */
function Specimen() {
  return (
    <svg className={styles.emblem} viewBox="0 0 240 240" fill="none" aria-hidden="true" focusable="false">
      <rect className={styles.specimenCase} x="36" y="36" width="168" height="168" />
      <path className={styles.specimenCross} d="M120 52v136M52 120h136" />
      <circle className={styles.specimenRing} cx="120" cy="120" r="46" />
      <circle className={styles.specimenCore} cx="120" cy="120" r="6" />
      <path className={styles.specimenTag} d="M150 196h44v-22h-44z" />
    </svg>
  )
}

export function Emblem({ climate, size = 'normal' }: { climate: Climate; size?: 'small' | 'normal' | 'large' }) {
  const emblem =
    climate === 'axiis' ? <Axiis /> : climate === 'fxil' ? <Fxil /> : climate === 'princehq' ? <Princehq /> : <Specimen />
  return (
    <span className={styles.holder} data-size={size}>
      {emblem}
    </span>
  )
}
