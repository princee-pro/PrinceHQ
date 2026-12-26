// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'

import { nameControls } from '@/admin/name-controls'

// Payload's forms, as it draws them, without a name on their controls (S7-V, ADR-0030).

const FORM = `
  <button class="nav-toggler app-header__mobile-nav-toggler" tabindex="-1" aria-label="Open Menu"></button>
  <ul class="doc-tabs__tabs"><a class="btn doc-tab" aria-label="Versions" href="#">Versions <span>13</span></a></ul>
  <div class="field-type date-time-field">
    <label class="field-label">Started <span>*</span></label>
    <div class="react-datepicker__input-container"><input type="text" id="date"></div>
    <button class="date-time-picker__clear-button" id="clear-date"></button>
  </div>
  <div class="field-type select">
    <label class="field-label">Who can see it</label>
    <input class="rs__input" id="list">
    <div class="clear-indicator" role="button" tabindex="0" aria-hidden="true" id="clear-list"></div>
    <button class="dropdown-indicator" aria-hidden="true" id="arrow"></button>
    <div class="rs__multi-value" role="button" tabindex="0" id="chosen"><span>Python</span><div class="rs__multi-value__remove" role="button" aria-label="Remove" id="cross"></div></div>
  </div>
  <div class="field-type array">
    <h3 class="array-field__title">Metrics</h3>
    <div class="clipboard-action__popup"><button class="popup-button" id="copy"></button></div>
    <div class="collapsible">
      <div class="collapsible__drag" role="button" id="handle"></div>
      <div class="collapsible__header-wrap">Metric 01</div>
      <div class="array-actions"><button class="popup-button" id="row"></button></div>
    </div>
  </div>
  <div class="field-type text"><label class="field-label" for="named">Name</label><input id="named"></div>
  <div class="tabs-field__tabs"><button class="tabs-field__tab-button tabs-field__tab-button--active" id="tab-a">One</button><button class="tabs-field__tab-button" id="tab-b">Two</button></div>
  <table><thead><tr><th><div class="checkbox-input"><input type="checkbox" id="all"></div></th></tr></thead>
  <tbody><tr><td><div class="checkbox-input"><input type="checkbox" id="one"></div></td><td><a href="#">AXIIS</a></td></tr></tbody></table>`

const named = (id: string) => document.getElementById(id)?.getAttribute('aria-label')

describe('names for the controls of a form', () => {
  beforeEach(() => {
    document.body.innerHTML = FORM
    nameControls(document)
  })

  it('takes them from the words on the screen', () => {
    expect(Object.fromEntries(['date', 'clear-date', 'list', 'clear-list', 'chosen', 'cross', 'copy', 'handle', 'row', 'all', 'one'].map((id) => [id, named(id)]))).toEqual({
      date: 'Started',
      'clear-date': 'Clear Started',
      list: 'Who can see it',
      'clear-list': 'Clear Who can see it',
      chosen: 'Python',
      cross: 'Remove Python',
      copy: 'Copy or paste Metrics',
      handle: 'Move Metric 01',
      row: 'Actions for Metric 01',
      all: 'Select every row on this page',
      one: 'Select AXIIS',
    })
  })

  it('leaves what has a name, and takes away a name that hides what is written', () => {
    expect(named('named')).toBeNull()
    expect(document.querySelector('.doc-tab')?.hasAttribute('aria-label')).toBe(false)
  })

  it('keeps nothing reachable that a screen reader cannot hear', () => {
    expect(document.getElementById('clear-list')?.hasAttribute('aria-hidden')).toBe(false)
    expect(document.getElementById('arrow')?.getAttribute('tabindex')).toBe('-1')
    expect(document.getElementById('chosen')?.getAttribute('role')).toBe('group')
    expect(document.querySelector('.app-header__mobile-nav-toggler')?.hasAttribute('tabindex')).toBe(false)
  })

  it('says which tab is open, also after it changed, and is quiet the second time', () => {
    const before = document.body.innerHTML
    nameControls(document)
    expect(document.body.innerHTML).toBe(before)
    document.getElementById('tab-a')?.classList.remove('tabs-field__tab-button--active')
    document.getElementById('tab-b')?.classList.add('tabs-field__tab-button--active')
    nameControls(document)
    expect([...document.querySelectorAll('[aria-current]')].map(({ id }) => id)).toEqual(['tab-b'])
  })
})
