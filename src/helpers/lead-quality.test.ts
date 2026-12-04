/**
 * Run with `npm test` (Node's own test runner; Node 22.18+ reads TypeScript directly).
 *
 * The "real" cases are website enquiries logged as Lost (Scam) in Twenty between 11 Nov and
 * 4 Dec 2026, shortened, with names, brands, domains and phone numbers replaced. The pitch wording,
 * which is what the gate reads, is kept. The genuine cases are made up but typical.
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { checkLeadQuality, type LeadQualityInput } from './lead-quality.ts';

const filtered = (input: LeadQualityInput, reason: string) => {
  const result = checkLeadQuality(input);
  assert.equal(result.filtered, true, `should be filtered: ${JSON.stringify(input)}`);
  assert.ok(
    result.reasons.some((r) => r.startsWith(reason)),
    `expected "${reason}" in ${JSON.stringify(result.reasons)}`
  );
};

const passes = (input: LeadQualityInput) => {
  const result = checkLeadQuality(input);
  assert.equal(result.filtered, false, `should pass, got ${JSON.stringify(result.reasons)}`);
  assert.deepEqual(result.reasons, []);
};

describe('real Lost (Scam) enquiries from Twenty are kept out', () => {
  test('residential proxy vendor (1 Dec)', () =>
    filtered(
      {
        email: 'sam@exampleproxy.com',
        domainDays: 1422,
        message:
          'Hi, Sam from ExampleProxy. Could residential proxies help with public local search data?',
      },
      'Selling proxies'
    ));

  test('paid cover-story feature (24 Nov)', () =>
    filtered(
      {
        email: 'editor@example-times.com',
        domainDays: 2220,
        message:
          'We are currently preparing our special edition, "Managed Services Excellence 2027: Innovators in IT Infrastructure & Digital Transformation"... This is a Paid Cover Story Feature Opportunity, with a participation fee covering editorial development, professional design, publication, and promotional activities.',
      },
      'Paid feature or cover-story pitch'
    ));

  test('paid cover-story pitch, second publication (3 Dec)', () =>
    filtered(
      {
        email: 'features@example-times-usa.com',
        domainDays: 359,
        message:
          'As part of our special edition, "Robotics & Automation Excellence 2027: Innovators in Intelligent Systems & Autonomous Technologies," we invite select organizations ... This is a Paid Cover Story Opportunity covering editorial development, design, publication, and promotion.',
      },
      'Paid feature or cover-story pitch'
    ));

  test('"free directory listing" (23 and 24 Nov)', () =>
    filtered(
      {
        email: 'oliver@example-profiles.net',
        domainDays: 984,
        message:
          'Hello, Quick question. Is your agency listed on ExampleProfiles? We have buyers searching for app development providers every day, and we are looking to feature strong app development agencies right now. If you are open to it, you can create a profile at no cost. Takes about 5 minutes and it has to be done from your registered business email, then we approve it on our side. One tip if you do: link to your profile from your site, on a Partners or Awards page.',
      },
      'Directory-listing pitch'
    ));

  test('blank-page ad-revenue template (24 Nov)', () =>
    filtered(
      {
        email: 'owner@example-banklist.us',
        message:
          'We have a finance website https://www.example-banklist.us I run advertisements on it. Whenever somebody clicks on the advertisements it shows a blank page, because of this I am loosing good chunk of ad revenue. Could you please solve the issue. I would like to know how much you charge monthly for website maintenance.',
      },
      'Known scam template'
    ));

  test('voice AI reseller pitch aimed at GoHighLevel agencies (2 Dec)', () =>
    filtered(
      {
        email: 'dev@example-soft.com',
        domainDays: 10920,
        message:
          'Hello, We’re looking to establish partnerships with GoHighLevel agencies and CRM implementation providers. ExampleVoice is an Omnichannel Voice AI Platform that helps agencies expand their service offering with AI-powered voice agents. We are interested in building referral and reseller partnerships with agencies that implement CRM, automation and AI solutions for their clients. Would you be open to discussing a potential partnership?',
      },
      'Partner or reseller pitch aimed at agencies'
    ));

  test('"do you need more clients" events club (19 Nov)', () =>
    filtered(
      {
        email: 'founder@example-bytes.io',
        message:
          'Do you need more clients and want to attend AWS re:Invent in the USA and GITEX Global in Dubai with us? I emailed you an invitation about this but haven’t heard back. I hope you don’t mind me reaching out through your form, I figured this might help my email stand out.',
      },
      'Selling us clients or leads'
    ));

  test('lookalike brand on a 6-day-old domain, "potential partnership" (20 Nov)', () =>
    filtered(
      {
        email: 'pat@example-bags.co.uk',
        domainDays: 6,
        message:
          'Hello, we are looking for a professional marketing agency to help grow our business and reach more customers internationally. We would love to discuss a potential partnership.',
      },
      'Email domain registered 6 days ago'
    ));

  test('"recruiter" dev-partnership on a domain registered the day before (17 Nov)', () => {
    const input = {
      email: 'mo@example-lnnovative.com',
      domainDays: 0,
      message:
        "Hi Development Team, My name is Mo, and I'm a Senior Technical Recruiter at Example Innovative Solutions Inc. We're currently exploring a new platform concept and looking for an experienced development team to help bring it to life. The project focuses on business verification, combining blockchain technology, AI, and SaaS. If this sounds like something your team would be interested in, I'd be happy to share the project requirements and discuss the potential for a development partnership.",
    };
    filtered(input, 'Email domain registered 0 days ago');
    assert.deepEqual(checkLeadQuality(input).reasons, [
      'Email domain registered 0 days ago',
      'Partnership wording',
      'Written by a recruiter',
    ]);
  });

  test('known gap: lookalike domain offering "a document" (9 Nov) still gets through', () =>
    // A 111-day-old lookalike of a real wholesaler, offering a requirements document. Nothing
    // in the text is a pitch, and the domain is past 30 days, so the gate lets it through; the
    // email still says "⚠️ New domain" and the scam checklist is what catches it.
    passes({
      email: 'buyer@example-lnland-plastics.com',
      domainDays: 111,
      message:
        'Hi, we found you on Trustpilot and have a new project. I have a document with the requirements, can I send it over for a quote?',
    }));
});

describe('other spam signs', () => {
  test('a disposable address, even with a sensible message', () =>
    filtered(
      { email: 'jo@mailinator.com', message: 'We need a booking app for our clinic.' },
      'Disposable email address (mailinator.com)'
    ));

  test('a subdomain of a disposable service', () =>
    filtered({ email: 'x@inbox.guerrillamail.com' }, 'Disposable email address'));

  test('a kit request from a throwaway inbox', () =>
    filtered({ email: 'a@yopmail.com' }, 'Disposable email address'));

  test('a link-stuffed message', () =>
    filtered(
      {
        email: 'promo@example.com',
        message:
          'Best deals https://a.example https://b.example www.c.example https://d.example click now',
      },
      '4 links in the message'
    ));

  test('a seller of backlinks', () =>
    filtered(
      {
        email: 'outreach@example.com',
        message: 'Hi, we offer high quality guest posts and do-follow backlinks on DA 70 sites.',
      },
      'SEO or link-building pitch'
    ));

  test('the "I was checking your website" SEO opener', () =>
    filtered(
      {
        email: 'seo.expert@gmail.com',
        message:
          'Hi, I was checking your website and found some errors which are why it is not ranking. Can I send you a free audit?',
      },
      'SEO or link-building pitch'
    ));

  test('a new domain on a .xyz address', () =>
    filtered(
      { email: 'ceo@example-co.xyz', domainDays: 12 },
      'Email domain registered 12 days ago'
    ));
});

describe('genuine enquiries go to GoHighLevel as before', () => {
  test('an accounting practice on Gmail', () =>
    passes({
      name: 'Jane Practice',
      email: 'jane.practice@gmail.com',
      company: 'Practice & Co',
      message:
        "Hi, we're a 4-partner practice in Leeds with about 300 MTD clients. We'd like to automate chasing clients for their quarterly records. Can we book a call?",
    }));

  test('a startup on a brand-new domain with a requirements document', () =>
    passes({
      email: 'founder@example-lettings.co.uk',
      domainDays: 10,
      message:
        "We're launching a lettings platform and need an MVP built in the next three months. I can share the requirements document and wireframes.",
    }));

  test('an agency looking for a white-label development partner', () =>
    passes({
      email: 'ops@example-agency.co.uk',
      domainDays: 3200,
      message:
        "We're a digital agency in Manchester looking for a white-label development partner for our clients' web apps. Could we discuss a potential partnership?",
    }));

  test('a buyer who wants SEO and backlinks', () =>
    passes({
      email: 'owner@example-shop.co.uk',
      domainDays: 900,
      message:
        "Our site isn't ranking on the first page of Google. Can you help with SEO and backlinks, and how much would it cost?",
    }));

  test('a buyer whose ads land on a blank page', () =>
    passes({
      email: 'marketing@example-clinic.co.uk',
      domainDays: 2500,
      message:
        'When people click our Google Ads they land on a blank page and we are losing enquiries. Can you fix it this week?',
    }));

  test('a buyer asking a question that starts "do you need more"', () =>
    passes({
      email: 'pm@example-logistics.com',
      domainDays: 4000,
      message: 'Do you need more details from us before you can quote for the driver app?',
    }));

  test('a buyer with a long-term partnership in mind', () =>
    passes({
      email: 'cto@example-health.io',
      domainDays: 20,
      message:
        "We're a new health startup looking for a long-term partnership with a reliable team to build our patient app.",
    }));

  test('a recruitment agency that needs a portal', () =>
    passes({
      email: 'md@example-recruitment.co.uk',
      domainDays: 5000,
      message: "We're a recruitment agency and need a candidate portal built with a client login.",
    }));

  test('a buyer sending three reference links', () =>
    passes({
      email: 'hello@example-events.com',
      message:
        'We like https://one.example, https://two.example and https://three.example. Can you build something similar for our events business?',
    }));

  test('a hire request with no notes', () =>
    passes({ name: 'Alex Buyer', email: 'alex@example-fintech.com', company: 'Example Fintech' }));

  test('a kit request with only an email', () =>
    passes({ email: 'partner@example-accountants.co.uk' }));
});
