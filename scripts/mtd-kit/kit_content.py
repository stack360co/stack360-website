"""The MTD client-chasing kit's words and dates, shared by the PDF and the tracker.

Facts are GOV.UK's, checked 1 December 2026 (SOURCES). The templates started from the
demo-practice by-hand run (~/stack360-crm/youtube/demo-practice/by-hand), rewritten as neutral,
reusable text: placeholders in [square brackets], no client names. UK English. No prices.
"""

from datetime import date

SOURCES = [
    (
        'GOV.UK, Find out if and when you need to use Making Tax Digital for Income Tax',
        'https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax',
    ),
    (
        'GOV.UK, Send quarterly updates (Use Making Tax Digital for Income Tax)',
        'https://www.gov.uk/guidance/use-making-tax-digital-for-income-tax/send-quarterly-updates',
    ),
    (
        'GOV.UK, Sign up for Making Tax Digital for Income Tax (updated 19 November 2026)',
        'https://www.gov.uk/guidance/sign-up-for-making-tax-digital-for-income-tax',
    ),
]

# Who has to use MTD for Income Tax, and from when (GOV.UK, "Find out if and when").
THRESHOLDS = [
    ('6 April 2026', 'Qualifying income over £50,000 (2024 to 2025 tax year)'),
    ('6 April 2027', 'Qualifying income over £30,000 (2025 to 2026 tax year)'),
    ('6 April 2028', 'Qualifying income over £20,000 (2026 to 2027 tax year)'),
]

# Suggested chase timetable: days after the update period ends.
REMINDER_OFFSETS = {'request': 1, 'reminder1': 8, 'reminder2': 15, 'team': 22}

# The next six quarterly updates (GOV.UK, "Send quarterly updates": standard and calendar periods).
DEADLINE_ROWS = [
    {
        'tax_year': '2026 to 2027',
        'standard': '6 April 2026 to 5 January 2027',
        'calendar': '1 April 2026 to 31 December 2026',
        'period_end': date(2027, 1, 5),
        'deadline': date(2027, 2, 7),
    },
    {
        'tax_year': '2026 to 2027',
        'standard': '6 April 2026 to 5 April 2027',
        'calendar': '1 April 2026 to 31 March 2027',
        'period_end': date(2027, 4, 5),
        'deadline': date(2027, 5, 7),
    },
    {
        'tax_year': '2027 to 2028',
        'standard': '6 April 2027 to 5 July 2027',
        'calendar': '1 April 2027 to 30 June 2027',
        'period_end': date(2027, 7, 5),
        'deadline': date(2027, 8, 7),
    },
    {
        'tax_year': '2027 to 2028',
        'standard': '6 April 2027 to 5 October 2027',
        'calendar': '1 April 2027 to 30 September 2027',
        'period_end': date(2027, 10, 5),
        'deadline': date(2027, 11, 7),
    },
    {
        'tax_year': '2027 to 2028',
        'standard': '6 April 2027 to 5 January 2028',
        'calendar': '1 April 2027 to 31 December 2027',
        'period_end': date(2028, 1, 5),
        'deadline': date(2028, 2, 7),
    },
    {
        'tax_year': '2027 to 2028',
        'standard': '6 April 2027 to 5 April 2028',
        'calendar': '1 April 2027 to 31 March 2028',
        'period_end': date(2028, 4, 5),
        'deadline': date(2028, 5, 7),
    },
]

TEMPLATES = [
    {
        'number': 1,
        'name': 'Records request',
        'when': 'The day after the update period ends',
        'to': 'The client',
        'subject': 'Records for your [deadline] quarterly update',
        'body': (
            'Hi [client first name],\n\n'
            "It's time to gather your records for your next Making Tax Digital quarterly update. "
            'This update covers [update period], and it is due with HMRC by [deadline].\n\n'
            'Please send us your income and expenses for the period, with any bank statements and '
            'receipts we have not seen yet. [Upload them here: upload link] or reply to this email with '
            'them attached.\n\n'
            'If you had no income or expenses in this period, just reply and let us know.\n\n'
            'Thank you,\n[your name]\n[practice name]'
        ),
    },
    {
        'number': 2,
        'name': 'Reminder 1',
        'when': '7 days after the request, if records are still missing',
        'to': 'The client',
        'subject': 'Reminder: records for your [deadline] update',
        'body': (
            'Hi [client first name],\n\n'
            'A quick reminder: we still need your records for [update period]. Your quarterly update is '
            'due with HMRC by [deadline], and we need time to check everything before we send it.\n\n'
            'Please send them by [date]. [Upload them here: upload link] or reply to this email.\n\n'
            'If you have sent them in the last day or two, thank you, and please ignore this email.\n\n'
            '[your name]\n[practice name]'
        ),
    },
    {
        'number': 3,
        'name': 'Reminder 2',
        'when': '7 days after reminder 1, if records are still missing',
        'to': 'The client',
        'subject': 'Second reminder: records for your [deadline] update',
        'body': (
            'Hi [client first name],\n\n'
            'We still have not received your records for [update period], and your quarterly update is due '
            'with HMRC by [deadline]. Please send them by [date] so we can send your update on time.\n\n'
            'If something is holding you up, reply to this email or call us on [phone number] and we will '
            'help.\n\n'
            '[your name]\n[practice name]'
        ),
    },
    {
        'number': 4,
        'name': 'Records received (team alert)',
        'when': 'As soon as a client sends their records',
        'to': 'Your team',
        'subject': 'Records received: [client name] ([ref]) for the [deadline] update',
        'body': (
            '[client name] ([ref]) has sent their records for the [deadline] update. Reminders stopped.\n\n'
            '[preparer] to review. The tracker now shows Records: Received.'
        ),
    },
    {
        'number': 5,
        'name': 'Still missing (team list)',
        'when': '7 days after reminder 2',
        'to': 'Your team',
        'subject': 'Still missing: records for the [deadline] update ([number] clients)',
        'body': (
            'These clients still have not sent their records for the [deadline] update:\n\n'
            '[client name] ([ref]), [reminders sent] reminders, preparer [preparer]\n'
            '[one line per client, copied from the tracker]\n\n'
            'Next step: a phone call from each preparer this week.'
        ),
    },
]
