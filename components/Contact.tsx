'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { me } from '@/lib/data'
import { Scene3D } from './Scene3D'
import { Ext, styles } from './ui'

export function Contact() {
  const [copied, setCopied] = useState('')
  const [form, setForm] = useState({ name: '', message: '' })
  const set = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value })

  async function copy() {
    try {
      await navigator.clipboard.writeText(me.email)
      setCopied('Email copied')
    } catch {
      setCopied('Copy failed. Select the address above instead.')
    }
    setTimeout(() => setCopied(''), 3000)
  }

  // No server needed: this opens the visitor's email app with the message filled in.
  function submit(e: FormEvent) {
    e.preventDefault()
    const subject = encodeURIComponent(`Portfolio message from ${form.name.trim()}`)
    window.location.href = `mailto:${me.email}?subject=${subject}&body=${encodeURIComponent(form.message.trim())}`
  }

  const field = 'mt-2 block w-full rounded-xl border-2 border-coal bg-transparent px-4 py-3 text-lg text-coal focus-visible:outline-coal'
  return (
    <section id="contact" className="mt-14 text-coal sm:mt-20 lg:mt-28">
      <Scene3D kind="wave" options={{}} className="h-40 sm:h-72" />
      <div className="bg-accent"><div className="wrap grid grid-cols-1 gap-8 py-14 sm:gap-14 sm:py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <h2 className="text-5xl sm:text-7xl">Let’s build something</h2>
          <p className="mt-6 text-xl font-medium">I’m looking for backend and full-stack roles.</p>
          <a href={`mailto:${me.email}`} className="mt-4 inline-flex min-h-11 items-center text-lg font-bold break-all hover:underline focus-visible:outline-coal sm:mt-6 sm:text-2xl">{me.email}</a>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:flex sm:gap-3">
            <button type="button" onClick={copy} className={`${styles.onHot} max-sm:px-3`}><span className="sm:hidden">Copy</span><span className="max-sm:hidden">Copy email</span></button>
            <Ext href={me.linkedin} className={`${styles.onHot} max-sm:px-3`}>LinkedIn</Ext>
            <Ext href={me.github} className={`${styles.onHot} max-sm:px-3`}>GitHub</Ext>
          </div>
          <p role="status" className="mt-3 min-h-7 font-semibold">{copied}</p>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="name" className="font-bold">Your name</label>
          <input id="name" name="name" autoComplete="name" required pattern=".*\S.*" value={form.name} onChange={set} className={field} />
          <label htmlFor="message" className="mt-5 block font-bold">Message</label>
          <textarea id="message" name="message" rows={5} required value={form.message} onChange={set} className={field} />
          <button className={`${styles.onHotSolid} mt-6 w-full sm:w-auto`}>Write email</button>
          <p className="mt-3 font-medium">This opens your email app with the message ready to send.</p>
        </form>
      </div></div>
    </section>
  )
}
