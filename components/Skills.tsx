'use client'

import { useState } from 'react'
import { allSkills, projects, skills, usedSkills } from '@/lib/data'
import { Scene3D } from './Scene3D'
import { Heading, styles } from './ui'

export function Skills() {
  const [skill, setSkill] = useState('Express.js')
  const uses = projects.filter((p) => p.skills.includes(skill))
  return (
    <section id="skills" className={styles.section}>
      <Heading api="/api/skills">Skills</Heading>
      <p className="mt-5 text-lg text-soft">Turn the globe, or pick a bright skill to see where I used it.</p>
      <div className="mt-6 flex flex-col gap-6 xl:mt-8 xl:flex-row xl:items-center xl:gap-10">
        <Scene3D kind="globe" value={skill} options={{ skills: allSkills, usable: usedSkills }} onPick={setSkill} className="mx-auto aspect-square w-full max-w-[36rem] xl:w-[46%]" />
        <div className="flex-1">
          {/* On phones the answer stays in view while you go through the list. */}
          <p aria-live="polite" className="sticky top-14 z-10 flex min-h-24 items-center bg-page py-2 text-lg xl:static xl:text-xl"><span>I used {skill} in {uses.map((p, i) => <span key={p.id}>{i > 0 && (i === uses.length - 1 ? ' and ' : ', ')}<a href={`#${p.id}`} className="font-semibold underline underline-offset-4 hover:text-hot">{p.name}</a></span>)}.</span></p>
          <dl className="border-t border-line">
            {Object.entries(skills).map(([k, list]) => (
              <div key={k} className="grid grid-cols-1 gap-x-10 gap-y-1 border-b border-line py-3 sm:gap-y-3 sm:py-5 md:grid-cols-[9rem_minmax(0,1fr)] md:items-center">
                <dt className="text-lg font-bold capitalize sm:text-xl">{k}</dt>
                <dd className="flex flex-wrap gap-2">
                  {list.map((s) => usedSkills.includes(s)
                    ? <button key={s} type="button" aria-pressed={s === skill} onClick={() => setSkill(s)} className={`min-h-11 rounded-full border px-4 transition-colors ${s === skill ? 'border-hot bg-accent font-semibold text-coal' : 'border-soft/60 hover:border-ink'}`}>{s}</button>
                    : <span key={s} className="flex min-h-9 items-center px-1.5 text-soft sm:min-h-11 sm:px-3">{s}</span>)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
