// Keep previously shared article links useful after merging sections.
(() => {
  const aliases = {
    'excel-monthly-aggregation': {
      'COVER-01':'article-body','table-1':'h2-1','table-2':'h2-2','table-3':'h2-4','table-4':'h2-5',
      'h3-1':'h2-4','h3-2':'h2-4','h3-3':'h2-7','h2-8':'h2-5'
    },
    'gbp-hours-holiday': {'hours-choice-caption':'article'},
    'gbp-review-reply': {choose:'examples'},
    'lp-cost-okayama': {'draft-example':'photo'},
    'lp-partner': {'compare-quotes':'decide','draft-example':'interview'},
    'lp-preparation': {'draft-example':'no-copy'},
    'quote-follow-up': {'followup-choice':'examples','record-flow':'record'},
    'restaurant-instagram-chatgpt-menu-caption': {
      'COVER-01':'article-body','DIAG-01':'h2-4','table-1':'h2-1','table-2':'h2-2','table-3':'h2-3','table-4':'h2-5',
      'h3-1':'h2-1','h3-2':'article-body','h3-3':'h2-3','h3-4':'h2-3','h3-5':'h2-4',
      'h3-6':'h2-5','h3-7':'h2-5','h2-6':'h2-5'
    },
    'website-no-inquiries': {choose:'article','inquiry-choice':'article','delivery-flow':'receive'}
  }
  function reveal() {
    const key = location.hash.slice(1)
    if (!key) return
    const alias = aliases[location.pathname.split('/')[2]]?.[key]
    const target = document.getElementById(alias || key)
    if (!target?.closest('article')) return
    let opened = false
    for (let el = target; el; el = el.parentElement) {
      if (el.tagName === 'DETAILS' && !el.open) {
        el.open = true
        opened = true
      }
    }
    if (opened || alias) target.scrollIntoView({block:'start',behavior:'instant'})
  }
  window.addEventListener('hashchange', reveal)
  reveal()
})()
