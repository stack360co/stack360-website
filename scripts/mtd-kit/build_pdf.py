"""Builds the MTD client-chasing kit's guide (PDF): HTML printed to A4 with headless Chrome.

Run: python3 scripts/mtd-kit/build_pdf.py
Writes public/downloads/mtd-client-chasing-kit/mtd-client-chasing-kit-v1.pdf
(and the HTML next to this script, for checking).

Fonts: Geist and Geist Mono (SIL Open Font License), the site's own. Facts: GOV.UK (kit_content).
"""

import base64
import html
import shutil
import subprocess
import tempfile
from datetime import timedelta
from pathlib import Path

from kit_content import DEADLINE_ROWS, REMINDER_OFFSETS, SOURCES, TEMPLATES, THRESHOLDS

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / 'public/downloads/mtd-client-chasing-kit/mtd-client-chasing-kit-v1.pdf'
HTML_OUT = HERE / 'kit.html'

e = html.escape


def font_face(family, file):
    data = base64.b64encode((HERE / 'fonts' / file).read_bytes()).decode()
    return (
        f"@font-face{{font-family:'{family}';src:url(data:font/woff2;base64,{data}) format('woff2');"
        'font-weight:100 900;font-style:normal}'
    )


def svg(name, height):
    raw = (ROOT / 'public' / name).read_text()
    return raw.replace('<svg ', f'<svg style="height:{height}px;width:auto" ', 1)


def d(value):
    return f'{value.day} {value:%B %Y}'


def short(value):
    return f'{value.day} {value:%b %Y}'


def body_html(text):
    out = []
    for para in text.split('\n\n'):
        out.append('<p>' + e(para).replace('\n', '<br>') + '</p>')
    html_text = ''.join(out)
    # Placeholders stand out.
    import re

    return re.sub(r'\[([^\]]+)\]', r'<span class="ph">[\1]</span>', html_text)


thresholds = ''.join(f'<tr><td>From {e(w)}</td><td>{e(t)}</td></tr>' for w, t in THRESHOLDS)
periods = ''.join(
    f'<tr><td>{e(r["standard"])}</td><td>{e(r["calendar"])}</td><td><b>{d(r["deadline"])}</b></td></tr>'
    for r in DEADLINE_ROWS
)
o = REMINDER_OFFSETS
chase = ''.join(
    '<tr>'
    f'<td><b>{short(r["deadline"])}</b><br><span class="muted">period ends {short(r["period_end"])}</span></td>'
    f'<td>{short(r["period_end"] + timedelta(o["request"]))}</td>'
    f'<td>{short(r["period_end"] + timedelta(o["reminder1"]))}</td>'
    f'<td>{short(r["period_end"] + timedelta(o["reminder2"]))}</td>'
    f'<td>{short(r["period_end"] + timedelta(o["team"]))}</td>'
    '</tr>'
    for r in DEADLINE_ROWS
)
templates = ''.join(
    '<section class="tpl">'
    f'<div class="tpl-head"><span class="num">{t["number"]}</span><div><h3>{e(t["name"])}</h3>'
    f'<p class="muted">To: {e(t["to"])} · Send: {e(t["when"])}</p></div></div>'
    f'<p class="subject"><span class="label">Subject</span> {body_html(t["subject"])[3:-4]}</p>'
    f'<div class="body">{body_html(t["body"])}</div>'
    '</section>'
    for t in TEMPLATES
)
sources = ''.join(f'<li>{e(label)}<br><span class="url">{e(url)}</span></li>' for label, url in SOURCES)

page = f"""<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<title>MTD client-chasing kit · Stack360</title>
<style>
{font_face('Geist', 'geist-latin.woff2')}
{font_face('Geist Mono', 'geist-mono-latin.woff2')}
@page {{ size: A4; margin: 16mm 16mm 18mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: 'Geist', Arial, sans-serif; color: #171717; font-size: 9.5pt; line-height: 1.45; margin: 0; }}
h1 {{ font-size: 24pt; line-height: 1.1; margin: 3mm 0 3mm; letter-spacing: -0.02em; font-weight: 800; }}
h2 {{ font-size: 15pt; margin: 0 0 3mm; letter-spacing: -0.01em; font-weight: 750; }}
h3 {{ font-size: 11.5pt; margin: 0; font-weight: 700; }}
p {{ margin: 0 0 2.5mm; }}
.eyebrow {{ font-family: 'Geist Mono', monospace; font-size: 8pt; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #e77725; }}
.lead {{ font-size: 12pt; color: #404040; max-width: 150mm; }}
.muted {{ color: #737373; font-size: 8.5pt; margin: 0; }}
.brand {{ display: flex; align-items: center; gap: 3mm; }}
.box {{ border: 1px solid #e5e5e5; border-radius: 3mm; padding: 5mm 6mm; margin: 0 0 5mm; background: #fff; }}
.warm {{ background: #f6f0ed; border-color: #f0e4dd; }}
.inside li {{ margin: 0 0 1.5mm; }}
table {{ width: 100%; border-collapse: collapse; margin: 2mm 0 3mm; font-size: 9pt; }}
th {{ text-align: left; background: #171717; color: #fff; font-weight: 600; padding: 2mm 2.5mm; }}
td {{ border-bottom: 1px solid #e5e5e5; padding: 2mm 2.5mm; vertical-align: top; }}
.page {{ break-after: page; }}
.tpl {{ border: 1px solid #e5e5e5; border-radius: 3mm; padding: 4.5mm 5.5mm; margin: 0 0 4.5mm; break-inside: avoid; }}
.tpl-head {{ display: flex; gap: 3.5mm; align-items: flex-start; margin-bottom: 2.5mm; }}
.num {{ flex: none; width: 7mm; height: 7mm; border-radius: 50%; background: #e77725; color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 9.5pt; }}
.subject {{ background: #f5f5f5; border-radius: 2mm; padding: 2mm 3mm; font-weight: 600; }}
.label {{ font-family: 'Geist Mono', monospace; font-size: 7.5pt; letter-spacing: 0.1em; text-transform: uppercase; color: #737373; margin-right: 2mm; }}
.body {{ padding: 1mm 1mm 0; }}
.body p {{ margin: 0 0 2mm; }}
.ph {{ background: #fff1e6; color: #b45309; border-radius: 1mm; padding: 0 0.6mm; }}
.url {{ font-family: 'Geist Mono', monospace; font-size: 7.5pt; color: #737373; word-break: break-all; }}
.sources {{ padding-left: 4mm; margin: 0; font-size: 8.5pt; }}
.sources li {{ margin: 0 0 2mm; }}
.cta {{ background: #171717; color: #fff; border-radius: 3mm; padding: 6mm; margin-top: 6mm; }}
.cta h2 {{ color: #fff; }}
.cta a {{ color: #f5a463; }}
footer {{ font-size: 8pt; color: #737373; margin-top: 6mm; }}
</style></head><body>

<div class="page">
  <div class="brand">{svg('favicon.svg', 26)}{svg('stack360-text.svg', 17)}</div>
  <p class="eyebrow" style="margin-top:9mm">Free kit for UK accountancy and bookkeeping practices</p>
  <h1>MTD client-chasing kit</h1>
  <p class="lead">Templates and a timetable for chasing sole-trader and landlord clients for their records before every Making Tax Digital quarterly update.</p>

  <div class="box inside" style="margin-top:5mm">
    <h2>What's inside</h2>
    <ul>
      <li><b>The dates that matter:</b> who joins MTD for Income Tax and when (page 1), and the quarterly update deadlines (page 2).</li>
      <li><b>A chase timetable</b> for the next six deadlines: when to send the request, the two reminders and the team list (page 2).</li>
      <li><b>Five email templates:</b> the records request, two reminders, the "records received" team alert and the still-missing team list (pages 4 and 5).</li>
      <li><b>The records tracker</b> (the Excel file sent with this guide): one row per client, with the next step worked out for you.</li>
    </ul>
  </div>

  <div class="box">
    <h2>Making Tax Digital for Income Tax: the dates that matter</h2>
    <p>Sole traders and landlords join in waves, by their qualifying income from self-employment and property:</p>
    <table><tr><th style="width:32%">Must use MTD</th><th>If their qualifying income is</th></tr>{thresholds}</table>
    <p><b>Penalties.</b> Late quarterly updates build up penalty points, and at the threshold HMRC charges a £200 penalty. But clients who must use MTD from 6 April 2026 or 6 April 2027 get no penalty points for late quarterly updates in their first tax year. Penalties still apply for late tax returns and late payment.</p>
  </div>
</div>

<div class="page">
  <p class="eyebrow">Quarterly update deadlines</p>
  <h2>The next six updates</h2>
  <p>Each quarterly update covers the tax year so far. The deadlines are the same for standard and calendar update periods.</p>
  <table><tr><th>Standard update period</th><th>Calendar update period</th><th style="width:22%">Deadline</th></tr>{periods}</table>
  <p class="eyebrow" style="margin-top:6mm">The chase timetable</p>
  <h2>When to send each email</h2>
  <p>A simple rhythm that leaves your team time to review before each deadline. Every date counts from the day the update period ends; move them to suit your practice (the tracker's Deadlines tab recalculates).</p>
  <table>
    <tr><th style="width:26%">Deadline</th><th>1. Records request<br><span style="font-weight:400">period end + {o['request']} day</span></th><th>2. Reminder 1<br><span style="font-weight:400">+ {o['reminder1']} days</span></th><th>3. Reminder 2<br><span style="font-weight:400">+ {o['reminder2']} days</span></th><th>5. Still-missing list<br><span style="font-weight:400">+ {o['team']} days</span></th></tr>
    {chase}
  </table>
</div>

<div class="page">
  <div class="box warm">
    <h2>How the kit fits together</h2>
    <p><b>1.</b> The day after the period ends, send template 1 to every client in the cycle and note the date in the tracker.</p>
    <p><b>2.</b> When records arrive, set the client to Received in the tracker and send template 4 to your team. No more reminders go to that client.</p>
    <p><b>3.</b> A week later, send template 2 to anyone still missing; a week after that, template 3.</p>
    <p><b>4.</b> A week after the second reminder, send template 5 so the preparers phone whoever is left, with time to spare before the deadline.</p>
  </div>
  <div class="box">
    <h2>Sources</h2>
    <p class="muted" style="margin-bottom:2mm">Checked on GOV.UK on 1 December 2026. This kit helps you organise the chasing; it is not tax advice. Check each client's position on GOV.UK.</p>
    <ol class="sources">{sources}</ol>
  </div>
</div>

<div>
  <p class="eyebrow">Email templates</p>
  <h2>Copy, then replace everything in <span class="ph">[square brackets]</span></h2>
  <p class="muted" style="margin-bottom:4mm">The same text is on the Templates tab of the tracker, ready to paste.</p>
  {templates}

  <div class="cta">
    <h2>Want these emails to send themselves?</h2>
    <p>Stack360 builds this for UK practices as automation: requests and reminders go out on their own, the reminders stop the moment a client's records arrive, and your team gets the alert and the still-missing list without anyone copying rows.</p>
    <p style="margin:0">Book a free 20-minute review: <a href="https://stack360.co/lp/accounting-automation?utm_source=mtd-kit&amp;utm_medium=pdf&amp;utm_campaign=mtd-kit#book">stack360.co/lp/accounting-automation</a></p>
  </div>
  <footer>© Stack360. Stack360 Ltd is registered in England and Wales, company number 17564014. sales@stack360.co · stack360.co</footer>
</div>
</body></html>"""

HTML_OUT.write_text(page, encoding='utf-8')
chrome = shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chromium-browser')
if not chrome:
    raise SystemExit('Chrome not found: open kit.html and print it to PDF instead.')
OUT.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as profile:
    subprocess.run(
        [
            chrome,
            '--headless=new',
            '--disable-gpu',
            f'--user-data-dir={profile}',
            '--no-pdf-header-footer',
            f'--print-to-pdf={OUT}',
            HTML_OUT.as_uri(),
        ],
        check=True,
        capture_output=True,
        timeout=120,
    )
print('wrote', OUT.relative_to(ROOT), OUT.stat().st_size, 'bytes')
