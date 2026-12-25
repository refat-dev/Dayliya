// One editor for both readers. Old entries are read in place, never erased.
// Each edited note has its own key so stale tabs cannot replace the list.
(() => {
  const prefix = 'dayliya:entry:'
  const pending = new Map()
  const panel = document.querySelector('#notebook')
  const modal = document.querySelector('dialog')
  const input = panel.querySelector('textarea')
  const select = panel.querySelector('select')
  const create = panel.querySelector('#new-note')
  const status = panel.querySelector('[role=status]')
  const date = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'long', year:'numeric'})
  const temporary = 'Not saved. Copy your writing before leaving this page.'
  let entries, active, unavailable, conflict

  function blank() {
    const time = Date.now()
    const id = crypto.randomUUID?.() || time + '-' + Math.random().toString(36).slice(2)
    return {id, time, text:''}
  }

  function parse(raw) {
    try { return JSON.parse(raw) } catch { return null }
  }

  function valid(note) {
    return note && typeof note.text === 'string' &&
      Number.isFinite(note.time) && Number.isFinite(new Date(note.time).getTime())
  }

  function readEntries() {
    const result = new Map()
    unavailable = false
    try {
      const old = parse(localStorage.getItem('daylume:notes'))
      if (Array.isArray(old)) {
        old.forEach((note, index) => {
          if (!valid(note)) return
          let id = 'old-' + (note.id ?? index)
          if (result.has(id)) id += '-' + index
          result.set(id, {...note, id})
        })
      }
      const single = localStorage.getItem('daylume-note')
      if (single && !Array.from(result.values()).some(n => n.text === single)) {
        result.set('single', {id:'single', time:0, text:single})
      }
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (!key?.startsWith(prefix)) continue
        const note = parse(localStorage.getItem(key))
        if (valid(note) && key === prefix + note.id) result.set(note.id, note)
      }
    } catch {
      unavailable = true
    }
    pending.forEach((note, id) => result.set(id, note))
    return Array.from(result.values()).sort((a,b) => b.time - a.time)
  }

  function choose(note) {
    active = note
    input.value = note.text
    create.disabled = !note.text.trim()
    select.replaceChildren(...entries.map(item => {
      const title = item.time ? date.format(item.time) : 'Earlier note'
      return new Option(title + (item.text && item !== note ? ' · ' + item.text.slice(0,16) : ''), item.id)
    }))
    select.value = note.id
    status.textContent = unavailable || pending.has(note.id) ? temporary :
      note === conflict ? 'Another tab edited this note. Both versions are kept.' :
      note.text ? 'Saved in this browser.' : 'Notes stay in this browser.'
  }

  input.addEventListener('input', () => {
    const text = input.value
    const caret = input.selectionStart
    create.disabled = !text.trim()
    try {
      const current = parse(localStorage.getItem(prefix + active.id))
      if (valid(current) && current.text !== active.text && current.text !== text) {
        // Fork a stale edit rather than overwriting a newer revision.
        const previous = active
        pending.delete(previous.id)
        entries[entries.indexOf(previous)] = current
        conflict = blank()
        entries.unshift(conflict)
        choose(conflict)
        input.value = text
        input.setSelectionRange(caret, caret)
        create.disabled = !text.trim()
      }
      active.text = text
      localStorage.setItem(prefix + active.id, JSON.stringify(active))
      pending.delete(active.id)
      unavailable = false
      status.textContent = active === conflict ?
        'Another tab edited this note. Both versions are kept.' : 'Saved in this browser.'
    } catch {
      active.text = text
      pending.set(active.id, active)
      status.textContent = temporary
    }
  })

  select.onchange = () => choose(entries.find(n => n.id === select.value) || entries[0])
  create.onclick = () => {
    const next = blank()
    entries = [next, ...entries.filter(n => n.text.length)]
    choose(next)
    input.focus()
  }
  panel.querySelector('#done').onclick = () => modal.close()

  window.showJournal = () => {
    entries = readEntries()
    if (!entries.length) entries.push(blank())
    choose(entries[0])
    document.getElementById('page').hidden = true
    panel.hidden = false
    modal.setAttribute('aria-labelledby', 'journal-title')
    if (!modal.open) modal.showModal()
    modal.scrollTop = 0
    input.focus({preventScroll:true})
  }
  modal.addEventListener('close', () => {
    if (modal.open || panel.hidden) return
    panel.hidden = true
    input.value = ''
    select.replaceChildren()
    document.getElementById('page').hidden = false
    modal.removeAttribute('aria-labelledby')
  })
  window.addEventListener('beforeunload', event => {
    if (!pending.size) return
    event.preventDefault()
    event.returnValue = true
  })
})()
