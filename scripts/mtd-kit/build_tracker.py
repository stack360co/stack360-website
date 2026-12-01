"""Builds the MTD client-chasing kit's records tracker (XLSX).

Run: python3 scripts/mtd-kit/build_tracker.py
Writes public/downloads/mtd-client-chasing-kit/mtd-records-tracker-v1.xlsx

Every MTD date and threshold here is from GOV.UK (sources on the Deadlines and How to use tabs).
No client names: the one example row says it is an example. No prices.
"""

from datetime import date, timedelta
from pathlib import Path

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

from kit_content import (
    DEADLINE_ROWS,
    REMINDER_OFFSETS,
    SOURCES,
    TEMPLATES,
)

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/downloads/mtd-client-chasing-kit/mtd-records-tracker-v1.xlsx'

FONT = 'Arial'
ORANGE = 'E77725'
INK = '171717'
GREY = '737373'
INPUT_FILL = PatternFill('solid', fgColor='FFF7CC')  # cells to fill in
HEAD_FILL = PatternFill('solid', fgColor=INK)
SOFT_FILL = PatternFill('solid', fgColor='F6F0ED')
THIN = Side(style='thin', color='D4D4D4')
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def font(**kw):
    return Font(name=FONT, **{'size': 10, 'color': INK, **kw})


def title(ws, text, sub=None):
    ws['A1'] = text
    ws['A1'].font = font(size=16, bold=True)
    if sub:
        ws['A2'] = sub
        ws['A2'].font = font(color=GREY)


# --------------------------------------------------------------------------------------------
wb = Workbook()
wb.calculation.fullCalcOnLoad = True  # no cached values from openpyxl: calculate on open

# How to use ----------------------------------------------------------------------------------
how = wb.active
how.title = 'How to use'
how.column_dimensions['A'].width = 110
title(how, 'MTD records tracker', 'Part of the free MTD client-chasing kit from Stack360 · stack360.co')
lines = [
    ('Who it is for', True),
    (
        'UK accountancy and bookkeeping practices with sole-trader and landlord clients on Making Tax '
        'Digital for Income Tax, who chase each client for records before every quarterly update.',
        False,
    ),
    ('How to use it', True),
    ('1. On the Tracker tab, add one row per client who owes records for this quarter. Fill in the yellow cells only.', False),
    ('2. Send the records request (Templates tab, template 1) and put today\'s date in "Request sent".', False),
    ('3. "Next step" tells you what is due: a reminder 7 days after the request or the last reminder, then the team list after 2 reminders.', False),
    ('4. When a client\'s records arrive, set "Records" to Received and send the team alert (template 4).', False),
    ('5. Before the deadline, send the still-missing list (template 5) so the preparers can phone those clients.', False),
    ('6. The Deadlines tab has each update period, its deadline and the dates to send each email.', False),
    ('Legend', True),
    ('Yellow cells: fill these in. White cells with grey text: worked out for you, leave them as they are.', False),
    ('Row 2 on the Tracker is an example: overwrite or delete it.', False),
    ('Sources (GOV.UK, checked 1 December 2026)', True),
    *[(f'{label}: {url}', False) for label, url in SOURCES],
    ('This tracker helps you organise the chasing. It is not tax advice: check each client\'s position on GOV.UK.', False),
    ('Want the requests and reminders to send themselves?', True),
    (
        'Stack360 builds this as automation for UK practices: requests and reminders that go out on their own, '
        'and your team alerted the moment records arrive. Book a free 20-minute review at stack360.co/lp/accounting-automation',
        False,
    ),
    ('Stack360 Ltd is registered in England and Wales, company number 17564014.', False),
]
for i, (text, heading) in enumerate(lines, start=4):
    cell = how.cell(row=i, column=1, value=text)
    cell.font = font(bold=heading, size=11 if heading else 10, color=ORANGE if heading else INK)
    cell.alignment = Alignment(wrap_text=True, vertical='top')

# Tracker ------------------------------------------------------------------------------------
tr = wb.create_sheet('Tracker')
headers = [
    ('Ref', 8, True),
    ('Client', 24, True),
    ('Type', 22, True),
    ('Email', 28, True),
    ('Update period', 26, True),
    ('Deadline', 13, True),
    ('Records', 12, True),
    ('Request sent', 13, True),
    ('Reminders sent', 10, True),
    ('Last reminder', 13, True),
    ('Next step', 40, False),
    ('Days to deadline', 11, False),
    ('Preparer', 14, True),
    ('Notes', 36, True),
]
for col, (name, width, _) in enumerate(headers, start=1):
    cell = tr.cell(row=1, column=col, value=name)
    cell.font = font(bold=True, color='FFFFFF')
    cell.fill = HEAD_FILL
    cell.alignment = Alignment(wrap_text=True, vertical='center')
    cell.border = BOX
    tr.column_dimensions[cell.column_letter].width = width
tr.row_dimensions[1].height = 30
tr.freeze_panes = 'C2'

FIRST, LAST = 2, 151  # one example row plus 149 empty rows
DATE_COLS = {'F', 'H', 'J'}
for r in range(FIRST, LAST + 1):
    for col, (name, _, is_input) in enumerate(headers, start=1):
        cell = tr.cell(row=r, column=col)
        cell.border = BOX
        cell.font = font() if is_input else font(color=GREY)
        if is_input:
            cell.fill = INPUT_FILL
        if cell.column_letter in DATE_COLS:
            cell.number_format = 'd mmm yyyy'
    # Next step: request first, then a reminder 7 days after the request or the last reminder,
    # then the team list once 2 reminders have gone.
    since = f'IF(J{r}="",H{r},J{r})'
    tr[f'K{r}'] = (
        f'=IF(B{r}="","",IF(G{r}="Received","Done: records in, preparer to review",'
        f'IF(H{r}="","Send the records request (template 1)",'
        f'IF(N(I{r})>=2,"Add to the still-missing list (template 5) and phone",'
        f'IF(TODAY()-{since}>=7,"Send reminder "&(N(I{r})+1)&" (template "&(N(I{r})+2)&")",'
        f'"Wait: next reminder on "&TEXT({since}+7,"d mmm"))))))'
    )
    tr[f'L{r}'] = f'=IF(OR(B{r}="",F{r}="",G{r}="Received"),"",F{r}-TODAY())'
    tr[f'L{r}'].number_format = '0'

# The example row (row 2): labelled, no person's name.
example = {
    'A': 'C001',
    'B': 'Example client (overwrite me)',
    'C': 'Sole trader',
    'D': 'name@example.com',
    'E': '6 April 2026 to 5 January 2027',
    'F': date(2027, 2, 7),
    'G': 'Missing',
    'H': date(2027, 1, 6),
    'I': 1,
    'J': date(2027, 1, 13),
    'M': 'Preparer name',
    'N': 'Example row: overwrite or delete',
}
for col, value in example.items():
    cell = tr[f'{col}2']
    cell.value = value
    cell.font = font(italic=True, color=GREY)

for col, note in {
    'G': 'Missing until the records arrive, then Received.',
    'I': 'How many reminders you have sent (0, 1 or 2).',
    'K': 'Worked out from the dates: leave it as it is.',
    'L': 'Days left until the deadline while records are still missing.',
}.items():
    tr[f'{col}1'].comment = Comment(note, 'Stack360')

rng = lambda c: f'{c}{FIRST}:{c}{LAST}'  # noqa: E731
types = DataValidation(type='list', formula1='"Sole trader,Landlord,Sole trader and landlord"', allow_blank=True)
records = DataValidation(type='list', formula1='"Missing,Received"', allow_blank=True)
reminders = DataValidation(type='whole', operator='between', formula1='0', formula2='2', allow_blank=True)
reminders.error = 'Enter 0, 1 or 2.'
dates = DataValidation(type='date', operator='greaterThan', formula1='DATE(2026,1,1)', allow_blank=True)
dates.error = 'Enter a date, for example 6/1/2027.'
for dv, cols in ((types, 'C'), (records, 'G'), (reminders, 'I'), (dates, 'FHJ')):
    tr.add_data_validation(dv)
    for c in cols:
        dv.add(rng(c))

red = PatternFill('solid', fgColor='FDE2E1')
green = PatternFill('solid', fgColor='DCF5E3')
tr.conditional_formatting.add(rng('G'), FormulaRule(formula=[f'$G{FIRST}="Missing"'], fill=red))
tr.conditional_formatting.add(rng('G'), FormulaRule(formula=[f'$G{FIRST}="Received"'], fill=green))
tr.conditional_formatting.add(
    rng('L'),
    FormulaRule(formula=[f'AND($L{FIRST}<>"",$L{FIRST}<=7)'], font=Font(name=FONT, bold=True, color='C0262D')),
)
tr.auto_filter.ref = f'A1:N{LAST}'

# Deadlines ----------------------------------------------------------------------------------
dl = wb.create_sheet('Deadlines')
title(dl, 'Quarterly update deadlines and when to chase', 'Dates from GOV.UK. Chase dates are a suggested timetable: change the day offsets in row 5 to suit your practice.')
cols = [
    ('Tax year', 11),
    ('Standard update period', 30),
    ('Calendar update period', 30),
    ('Deadline', 14),
    ('Period ends', 13),
    ('Send request', 13),
    ('Reminder 1', 13),
    ('Reminder 2', 13),
    ('Still-missing list', 15),
]
# Row 5: the offsets (days after the period ends) the chase dates use.
dl['A5'] = 'Days after the period ends:'
dl['A5'].font = font(bold=True)
dl.merge_cells('A5:E5')
for i, key in enumerate(('request', 'reminder1', 'reminder2', 'team'), start=6):
    cell = dl.cell(row=5, column=i, value=REMINDER_OFFSETS[key])
    cell.fill = INPUT_FILL
    cell.font = font(color='0000FF')
    cell.alignment = Alignment(horizontal='center')
for col, (name, width) in enumerate(cols, start=1):
    cell = dl.cell(row=7, column=col, value=name)
    cell.font = font(bold=True, color='FFFFFF')
    cell.fill = HEAD_FILL
    cell.border = BOX
    cell.alignment = Alignment(wrap_text=True, vertical='center')
    dl.column_dimensions[cell.column_letter].width = width
for i, row in enumerate(DEADLINE_ROWS, start=8):
    values = [row['tax_year'], row['standard'], row['calendar'], row['deadline'], row['period_end']]
    for col, value in enumerate(values, start=1):
        cell = dl.cell(row=i, column=col, value=value)
        cell.font = font()
        cell.border = BOX
        if isinstance(value, date):
            cell.number_format = 'd mmm yyyy'
    for col, letter in enumerate('FGHI', start=6):
        offset = dl.cell(row=5, column=col).coordinate
        cell = dl.cell(row=i, column=col, value=f'=$E{i}+${offset[0]}$5')
        cell.number_format = 'd mmm yyyy'
        cell.font = font(color=GREY)
        cell.border = BOX
end = 8 + len(DEADLINE_ROWS) + 1
notes = [
    'The standard update periods run from 6 April to the end of each quarter (cumulative). If a client\'s accounting period runs 1 April to 31 March, they can use calendar update periods instead: the deadlines are the same.',
    'Clients who must use Making Tax Digital for Income Tax from 6 April 2026 or 6 April 2027 get no penalty points for late quarterly updates in their first tax year. Penalties still apply for late tax returns and late payment.',
    'Late quarterly updates otherwise build up penalty points: at the threshold, HMRC charges a £200 penalty.',
    *[f'Source: {label}, {url}' for label, url in SOURCES],
]
for j, text in enumerate(notes):
    cell = dl.cell(row=end + j, column=1, value=text)
    cell.font = font(color=GREY if text.startswith('Source') else INK)
    dl.merge_cells(start_row=end + j, start_column=1, end_row=end + j, end_column=9)
    cell.alignment = Alignment(wrap_text=True, vertical='top')
    dl.row_dimensions[end + j].height = 30

# Templates ----------------------------------------------------------------------------------
tp = wb.create_sheet('Templates')
title(tp, 'Email templates', 'Copy the subject and the text. Replace everything in [square brackets].')
for col, (name, width) in enumerate((('Template', 24), ('When', 26), ('Subject', 44), ('Text', 90)), start=1):
    cell = tp.cell(row=4, column=col, value=name)
    cell.font = font(bold=True, color='FFFFFF')
    cell.fill = HEAD_FILL
    tp.column_dimensions[cell.column_letter].width = width
for i, t in enumerate(TEMPLATES, start=5):
    for col, value in enumerate((f"{t['number']}. {t['name']}", t['when'], t['subject'], t['body']), start=1):
        cell = tp.cell(row=i, column=col, value=value)
        cell.font = font(bold=(col == 1))
        cell.alignment = Alignment(wrap_text=True, vertical='top')
        cell.border = BOX
    tp.row_dimensions[i].height = 15 * (t['body'].count('\n') + 2)

for ws in wb.worksheets:
    ws.sheet_view.showGridLines = ws.title == 'Tracker'
wb.active = wb.worksheets.index(tr)

OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print('wrote', OUT.relative_to(ROOT))
