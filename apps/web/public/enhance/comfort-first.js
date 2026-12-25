/*
 * Reading comfort, before the first paint (S7-D, ADR-0028). A classic script
 * in the head, because a module would run after the page is drawn and the text
 * would jump. It reads one entry the visitor's own browser keeps, and writes
 * attributes that the stylesheet answers to. Nothing is sent anywhere.
 */
;(function () {
  var root = document.documentElement
  root.dataset.ownMotion = root.dataset.motion || ''
  root.dataset.ownEffects = root.dataset.effects || ''
  try {
    var kept = JSON.parse(window.localStorage.getItem('princehq-comfort') || 'null') || {}
    if (kept.text === 'large' || kept.text === 'largest') root.dataset.text = kept.text
    if (kept.lines === 'wide') root.dataset.lines = 'wide'
    if (kept.contrast === 'more') root.dataset.contrast = 'more'
    if (kept.motion === 'none') {
      root.dataset.still = ''
      root.dataset.motion = 'off'
      root.dataset.effects = ''
    }
  } catch {
    // Storage is refused or unreadable: the page is as designed.
  }
})()
