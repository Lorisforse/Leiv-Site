"""Genera docs/privacy.html e docs/404.html (in inglese) dalla testa e dal piede di docs/index.html.
Rilanciarlo dopo ogni modifica a index.html. Dati mancanti: restano "xxx".

Uso (dalla radice del progetto):  python -X utf8 scripts/pagine.py
"""
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / 'docs'
s = (SITE / 'index.html').read_text(encoding='utf-8')
head = s[:s.index('<main')]
tail = s[s.index('</main>'):]


def fix(t):
    t = re.sub(r'href="#(?!top")', 'href="index.html#', t)
    return t.replace('href="#top"', 'href="index.html#top"')


head = fix(re.sub(r'<link rel="modulepreload"[^>]*>\n', '', head))
head = re.sub(r'<div class="loader".*?</div>\n', '', head, flags=re.S)  # il loader solo sulla pagina principale
foot = tail[tail.index('<footer'):]
# pagine interne: il piede senza la chiamata finale e senza il logo di particelle
foot = re.sub(r'<div class="closing__cta close--type">.*?</a>\n    </div>\n', '', foot, flags=re.S)
foot = fix(foot).replace('<footer class="footer closing" id="contact" aria-labelledby="close-h">',
                         '<footer class="footer closing footer--plain" id="contact" aria-label="Footer">')
foot = foot.replace('<script src="assets/logo3d.js" defer></script>\n', '')
CSS = '''<style>.pagina .section{height:auto;padding-top:calc(var(--nav) + var(--s-8));padding-bottom:var(--s-9)}
.footer--plain{height:auto}
.testo{max-width:68ch;display:grid;gap:var(--s-4)}.testo h1{margin:0 0 var(--s-2)}.testo h2{margin:var(--s-6) 0 0;font-size:var(--t-h3)}
.testo p,.testo ul{margin:0;line-height:1.6}.testo ul{padding-left:1.2em;display:grid;gap:var(--s-2)}</style>
</head>'''


def page(name, title, descr, body, extra=''):
    h = head.replace('</head>', CSS + extra, 1)
    h = re.sub(r'<title>[^<]*', '<title>' + title, h)
    h = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + descr, h)
    h = h.replace('<body>', '<body class="pagina">', 1)
    out = h + '<main id="top">\n  <section class="section"><div class="wrap"><div class="testo">\n' + body + \
        '\n  </div></div></section>\n</main>\n\n' + foot
    (SITE / name).write_text(out, encoding='utf-8')
    print('scritto', name)


page('privacy.html', 'Privacy: Leiv, web designer in Brussels',
     'How the Leiv website handles your data: no cookies, no tracking, and the project form only opens your own email app.',
     '''    <h1>Privacy</h1>
    <p class="t-lead">This site sets no cookies, runs no analytics and loads nothing from other services. Fonts and pictures come from this server.</p>
    <h2>The project form</h2>
    <p>The form opens your own email app with your name, email and message filled in. Nothing is sent until you press send there, and nothing is stored on this site.</p>
    <h2>Who looks after your data</h2>
    <p>Leiv, xxx, Brussels. Email: xxx.</p>
    <p>I keep project emails as long as we work together and for the time the law asks for invoices. You can ask to see, correct or delete them at any time, and you can complain to the Belgian Data Protection Authority.</p>
    <h2>Server logs</h2>
    <p>Like any web server, this one writes the address and time of each request to a log for security. Logs are deleted after 14 days.</p>''')
page('404.html', 'Page not found: Leiv', 'This page of the Leiv website does not exist.',
     '''    <h1>This page does not exist</h1>
    <p class="t-lead">The link may be old or mistyped. The home page has the services, the process and the project form.</p>
    <div class="btn-row"><a class="btn btn--primary" href="index.html">Go to the home page</a></div>''',
     '<base href="/">\n' + ('' if 'name="robots"' in head else '<meta name="robots" content="noindex">\n'))
